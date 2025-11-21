const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

export default async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        // Get the origin for return URL
        const origin = req.headers.origin || 'https://www.luffgoods.com';

        const session = await stripe.checkout.sessions.create({
            ui_mode: 'embedded',
            line_items: [
                {
                    // Use the Price ID from your Stripe dashboard
                    // You need to create a product and price in Stripe first
                    price: process.env.STRIPE_PRICE_ID,
                    quantity: 1,
                },
            ],
            mode: 'payment',
            return_url: `${origin}/success.html?session_id={CHECKOUT_SESSION_ID}`,
            // Collect shipping address
            shipping_address_collection: {
                allowed_countries: ['GB', 'US', 'CA', 'AU', 'NZ', 'IE', 'FR', 'DE', 'NL', 'ES', 'IT'],
            },
            // Collect phone number
            phone_number_collection: {
                enabled: true,
            },
        });

        res.status(200).json({ clientSecret: session.client_secret });
    } catch (error) {
        console.error('Stripe error:', error);
        res.status(500).json({ error: error.message });
    }
}
