# Stripe Integration Guide for LUFF Pre-orders

## Overview

This guide explains how to implement the Stripe payment system for LUFF's pre-order functionality, where customers are charged when the product ships (not at checkout).

## Payment Flow Architecture

### Pre-order Flow (Recommended)
1. **Customer places order** → Card details are collected and validated
2. **Card is saved** → Using Stripe Setup Intents (no charge yet)
3. **Order is stored** → In your database with payment method ID
4. **When ready to ship** → Charge the saved card
5. **Ship product** → After successful payment

## Implementation Steps

### 1. Set Up Stripe Account

1. Create a Stripe account at https://stripe.com
2. Get your API keys from the Dashboard:
   - **Publishable key**: `pk_test_...` (for frontend)
   - **Secret key**: `sk_test_...` (for backend)

### 2. Frontend Setup (Already Implemented)

The checkout.js file is configured to:
- Collect card details securely using Stripe Elements
- Create Setup Intents for saving cards without charging
- Handle form validation and error display

**Update the publishable key in checkout.js:**
```javascript
const stripe = Stripe('pk_test_YOUR_ACTUAL_KEY_HERE');
```

### 3. Backend Implementation Required

You need to create a backend server with these endpoints:

#### A. Create Setup Intent Endpoint
```javascript
// POST /api/create-setup-intent
app.post('/api/create-setup-intent', async (req, res) => {
  const stripe = require('stripe')('sk_test_YOUR_SECRET_KEY');

  try {
    // Create customer
    const customer = await stripe.customers.create({
      email: req.body.email,
      name: req.body.shipping.name,
      phone: req.body.phone,
      address: req.body.shipping.address,
      metadata: {
        order_type: 'preorder',
        product: req.body.product
      }
    });

    // Create Setup Intent
    const setupIntent = await stripe.setupIntents.create({
      customer: customer.id,
      payment_method_types: ['card'],
      metadata: {
        product: req.body.product,
        amount: req.body.amount
      }
    });

    res.json({
      clientSecret: setupIntent.client_secret
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

#### B. Create Pre-order Endpoint
```javascript
// POST /api/create-preorder
app.post('/api/create-preorder', async (req, res) => {
  try {
    // Save order to database
    const order = await saveOrderToDatabase({
      customerId: req.body.customerId,
      paymentMethodId: req.body.paymentMethodId,
      shipping: req.body.shipping,
      product: req.body.product,
      amount: req.body.amount,
      status: 'pending_shipment',
      createdAt: new Date()
    });

    // Send confirmation email
    await sendConfirmationEmail(req.body.email, order.orderNumber);

    res.json({
      success: true,
      orderNumber: order.orderNumber
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

#### C. Charge When Shipping Endpoint
```javascript
// POST /api/charge-preorder
app.post('/api/charge-preorder', async (req, res) => {
  const stripe = require('stripe')('sk_test_YOUR_SECRET_KEY');

  try {
    const order = await getOrderFromDatabase(req.body.orderId);

    // Create and confirm payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: order.amount,
      currency: 'gbp',
      customer: order.customerId,
      payment_method: order.paymentMethodId,
      confirm: true,
      off_session: true,
      description: `LUFF ${order.product} - Order ${order.orderNumber}`
    });

    // Update order status
    await updateOrderStatus(order.id, 'paid_and_shipping');

    res.json({ success: true });
  } catch (error) {
    // Handle payment failure
    if (error.type === 'StripeCardError') {
      // Send email to customer about payment failure
      await sendPaymentFailedEmail(order.email);
    }
    res.status(500).json({ error: error.message });
  }
});
```

### 4. Database Schema

You'll need to store:

```sql
CREATE TABLE orders (
  id VARCHAR(255) PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE,
  customer_id VARCHAR(255),  -- Stripe customer ID
  payment_method_id VARCHAR(255),  -- Stripe payment method ID
  email VARCHAR(255),
  phone VARCHAR(50),
  shipping_name VARCHAR(255),
  shipping_address_line1 VARCHAR(255),
  shipping_address_line2 VARCHAR(255),
  shipping_city VARCHAR(100),
  shipping_state VARCHAR(100),
  shipping_postal_code VARCHAR(20),
  shipping_country VARCHAR(2),
  product VARCHAR(100),
  amount INTEGER,  -- In pence
  status ENUM('pending_shipment', 'paid_and_shipping', 'shipped', 'delivered', 'failed'),
  created_at TIMESTAMP,
  charged_at TIMESTAMP,
  shipped_at TIMESTAMP
);
```

### 5. Alternative: Stripe Checkout (Simpler Option)

If you want a simpler implementation, use Stripe Checkout with `payment_intent_data.setup_future_usage`:

```javascript
// Backend: Create Checkout Session
const session = await stripe.checkout.sessions.create({
  payment_method_types: ['card'],
  line_items: [{
    price_data: {
      currency: 'gbp',
      product_data: {
        name: '0.5 Duffle - Pre-order',
        description: 'Ships in 6-8 weeks'
      },
      unit_amount: 18500,
    },
    quantity: 1,
  }],
  mode: 'payment',
  payment_intent_data: {
    setup_future_usage: 'off_session',
    capture_method: 'manual'  // Don't capture immediately
  },
  success_url: 'https://yourdomain.com/success',
  cancel_url: 'https://yourdomain.com/cancel',
});

// Later, capture the payment when shipping
await stripe.paymentIntents.capture(paymentIntentId);
```

### 6. Testing

Use Stripe test cards:
- **Success**: 4242 4242 4242 4242
- **Decline**: 4000 0000 0000 9995
- **Requires authentication**: 4000 0025 0000 3155

### 7. Going Live Checklist

- [ ] Replace test API keys with live keys
- [ ] Set up webhooks for payment events
- [ ] Implement email notifications
- [ ] Add SSL certificate (HTTPS required)
- [ ] Test the full flow end-to-end
- [ ] Set up error monitoring
- [ ] Create admin dashboard for order management

### 8. Important Considerations

1. **PCI Compliance**: Using Stripe Elements keeps you PCI compliant
2. **SCA Compliance**: Setup Intents handle Strong Customer Authentication
3. **Failed Payments**: Implement retry logic and customer notifications
4. **Refunds**: Create a refund policy and process
5. **Order Management**: Build an admin panel to manage pre-orders

### 9. Webhook Events to Handle

```javascript
// Important webhook events
stripe.webhooks.constructEvent(request.body, signature, webhookSecret);

// Handle events:
- 'setup_intent.succeeded' - Card saved successfully
- 'payment_intent.succeeded' - Payment successful (when charging)
- 'payment_intent.payment_failed' - Payment failed
- 'customer.subscription.deleted' - If using subscriptions
```

### 10. Support Resources

- Stripe Documentation: https://stripe.com/docs
- Setup Intents Guide: https://stripe.com/docs/payments/setup-intents
- Stripe Support: https://support.stripe.com

## Questions?

For implementation help, consult the Stripe documentation or contact their support team. They offer excellent developer support and can help with specific integration questions.