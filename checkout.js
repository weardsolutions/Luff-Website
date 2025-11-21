// ============================================
// LUFF - Checkout Page JavaScript
// ============================================

// Initialize Stripe with test mode key
const stripe = Stripe('pk_test_51SQd4xH3tZfCID4aWFRVykwDbS6MF3Qgr563Pj9AnJ9RUUlagakB3p9MWgXza18uRmZzhs9ZEUqidv0SGvTy6yFv00dkG9ggyJ');
const elements = stripe.elements();

// n8n webhook URLs
const N8N_WEBHOOK_TEST = 'https://n8n.graduateapplication.online/webhook-test/97cdcc5c-966f-4ca8-b4cc-bfbc132bf80e';
const N8N_WEBHOOK_PROD = 'https://n8n.graduateapplication.online/webhook/97cdcc5c-966f-4ca8-b4cc-bfbc132bf80e';

// Use test webhook for now (change to N8N_WEBHOOK_PROD when ready for production)
const WEBHOOK_URL = N8N_WEBHOOK_TEST;

// Create card element with UK-friendly options
const cardElement = elements.create('card', {
    style: {
        base: {
            fontSize: '16px',
            color: '#0a0a0a',
            fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            '::placeholder': {
                color: '#a0a0a0',
            },
        },
        invalid: {
            color: '#dc3545',
        }
    },
    // Hide the postal code field from Stripe element since we collect it separately
    hidePostalCode: true
});

// Mount card element
document.addEventListener('DOMContentLoaded', function() {
    const cardElementContainer = document.getElementById('card-element');
    if (cardElementContainer) {
        cardElement.mount('#card-element');
    }

    // Handle payment method selection
    const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
    paymentMethods.forEach(method => {
        method.addEventListener('change', function() {
            const cardPayment = document.getElementById('card-payment');
            const paypalPayment = document.getElementById('paypal-payment');

            // Update active class
            document.querySelectorAll('.payment-method').forEach(label => {
                label.classList.remove('active');
            });
            this.parentElement.classList.add('active');

            if (this.value === 'card') {
                cardPayment.style.display = 'block';
                paypalPayment.style.display = 'none';
            } else if (this.value === 'paypal') {
                cardPayment.style.display = 'none';
                paypalPayment.style.display = 'block';
            }
        });
    });
});

// Handle real-time validation errors
cardElement.on('change', function(event) {
    const displayError = document.getElementById('card-errors');
    if (event.error) {
        displayError.textContent = event.error.message;
    } else {
        displayError.textContent = '';
    }
});

// Handle form submission
const form = document.getElementById('checkout-form');
if (form) {
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        // Clear any previous errors
        showError('');

        // Validate form
        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

            // Collect all form data
            const orderData = {
                // Contact Info
                email: document.getElementById('email').value,
                phone: document.getElementById('phone').value,

                // Shipping Address
                firstName: document.getElementById('firstName').value,
                lastName: document.getElementById('lastName').value,
                company: document.getElementById('company').value || '',
                address1: document.getElementById('address1').value,
                address2: document.getElementById('address2').value || '',
                city: document.getElementById('city').value,
                region: document.getElementById('region').value || '',
                postalCode: document.getElementById('postalCode').value,
                country: document.getElementById('country').value,

                // Marketing Preferences
                newsletter: document.getElementById('newsletter').checked,
                sms: document.getElementById('sms').checked,

                // Product Info
                product: '0.5 Duffle',
                amount: 7000, // £70.00 in pence
                currency: 'gbp',

                // Order metadata
                orderDate: new Date().toISOString(),
                paymentMethod: paymentMethod,
                testMode: true // Flag for test orders
            };

            if (paymentMethod === 'card') {
                // Create a token from the card element
                const {token, error} = await stripe.createToken(cardElement, {
                    name: `${orderData.firstName} ${orderData.lastName}`,
                    address_line1: orderData.address1,
                    address_line2: orderData.address2,
                    address_city: orderData.city,
                    address_state: orderData.region,
                    address_zip: orderData.postalCode,
                    address_country: orderData.country
                });

                if (error) {
                    showError(error.message);
                    setLoading(false);
                    return;
                }

                // Add Stripe token to order data
                orderData.stripeToken = token.id;
                orderData.cardLast4 = token.card.last4;
                orderData.cardBrand = token.card.brand;
                orderData.cardName = document.getElementById('cardName').value;

                // Send to n8n webhook
                const response = await fetch(WEBHOOK_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        action: 'create_preorder',
                        data: orderData
                    })
                });

                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }

                const result = await response.json();

                if (result.success || response.status === 200) {
                    // Generate order number if not provided by n8n
                    const orderNumber = result.orderNumber || 'LF' + Date.now().toString().slice(-8);
                    showSuccess(orderNumber);
                } else {
                    throw new Error(result.message || 'Failed to create pre-order');
                }

            } else if (paymentMethod === 'paypal') {
                // For PayPal, just send the order data
                orderData.paymentMethod = 'paypal';

                // Send to n8n for PayPal processing
                const response = await fetch(WEBHOOK_URL, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        action: 'create_paypal_preorder',
                        data: orderData
                    })
                });

                const result = await response.json();

                if (result.paypalUrl) {
                    // Redirect to PayPal
                    window.location.href = result.paypalUrl;
                } else {
                    // For now, just show success since PayPal isn't set up
                    showSuccess('LF' + Date.now().toString().slice(-8));
                }
            }

        } catch (err) {
            console.error('Checkout error:', err);
            showError('An error occurred processing your order. Please try again.');
            setLoading(false);
        }
    });
}

// Form validation
function validateForm() {
    const requiredFields = [
        'email', 'phone', 'firstName', 'lastName',
        'address1', 'city', 'postalCode', 'country'
    ];

    for (const fieldId of requiredFields) {
        const field = document.getElementById(fieldId);
        if (!field || !field.value.trim()) {
            field.focus();
            field.style.borderColor = '#dc3545';
            showError(`Please fill in all required fields.`);

            // Reset border color after 3 seconds
            setTimeout(() => {
                field.style.borderColor = '';
            }, 3000);

            return false;
        }
    }

    // Validate email
    const email = document.getElementById('email').value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showError('Please enter a valid email address.');
        return false;
    }

    return true;
}

// UI Helper Functions
function setLoading(isLoading) {
    const submitButton = document.getElementById('submit-btn');
    const buttonText = document.getElementById('button-text');
    const spinner = document.getElementById('spinner');

    if (isLoading) {
        submitButton.disabled = true;
        buttonText.classList.add('hidden');
        spinner.classList.remove('hidden');
    } else {
        submitButton.disabled = false;
        buttonText.classList.remove('hidden');
        spinner.classList.add('hidden');
    }
}

function showError(message) {
    const errorDiv = document.getElementById('card-errors');
    if (errorDiv) {
        errorDiv.textContent = message;
        if (message) {
            errorDiv.style.display = 'block';
        }
    } else if (message) {
        alert(message);
    }
}

function showSuccess(orderNumber) {
    // Show success modal
    const modal = document.getElementById('successModal');
    const orderNumberSpan = document.getElementById('orderNumber');

    if (orderNumberSpan) {
        orderNumberSpan.textContent = orderNumber;
    }

    if (modal) {
        modal.classList.remove('hidden');

        // Store order number in localStorage for confirmation page (optional)
        localStorage.setItem('lastOrderNumber', orderNumber);
    } else {
        alert(`Pre-order successful! Your order number is ${orderNumber}. You'll receive a confirmation email shortly.`);
        window.location.href = 'index.html';
    }
}

// Toggle promo code input
function togglePromo() {
    const promoInput = document.getElementById('promoInput');
    if (promoInput) {
        promoInput.classList.toggle('hidden');
    }
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('successModal');
    if (event.target === modal) {
        modal.classList.add('hidden');
    }
});

// Test card info display
console.log('%c🧪 Stripe Test Mode Active', 'color: #28a745; font-weight: bold; font-size: 14px;');
console.log('%cTest Card Numbers:', 'font-weight: bold; color: #0077BE;');
console.log('✅ Success: 4242 4242 4242 4242');
console.log('❌ Decline: 4000 0000 0000 9995');
console.log('🔐 3D Secure: 4000 0025 0000 3155');
console.log('Use any future expiry date and any 3-digit CVC');