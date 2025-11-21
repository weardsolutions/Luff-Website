# LUFF - 0.5 Duffle Website

Modern, mobile-first e-commerce website for the LUFF 0.5 Duffle bag pre-orders.

## 🎨 Features

- **Mobile-First Design** - Optimized for mobile users with responsive layouts
- **Modern UI** - Clean, minimalist design with smooth animations
- **Stripe Payment Integration** - Secure pre-order checkout via Stripe Payment Links
- **Product Gallery** - Interactive image gallery with swipe support
- **SEO Optimized** - Semantic HTML and meta tags

## 🚀 Quick Start

1. Clone the repository
2. Open `index.html` in your browser
3. That's it! No build process required.

## 📁 Project Structure

```
luff-website-/
├── index.html              # Homepage
├── product.html            # Product detail page
├── checkout.html           # Legacy checkout (replaced by Stripe)
├── styles.css              # Main stylesheet
├── product.css             # Product page styles
├── checkout.css            # Checkout page styles
├── script.js               # Main JavaScript
├── product.js              # Product page interactions
├── product-images/         # Product photography
│   ├── Bag image 1-Surfboard.png
│   ├── Bag image 2-Bag on Coat Stand.png
│   └── Bag image 3-Bag in back of landrover.png
└── README.md
```

## 💳 Stripe Payment Link Integration

The website uses Stripe Payment Links for a simple, secure checkout experience.

### Current Test Link
```
https://buy.stripe.com/test_3cIbJ1dzq9JzedT77J8og00
```

### For Production

1. Create a live Payment Link in your Stripe Dashboard
2. Replace all instances of the test link with your production link
3. Update in these files:
   - `index.html` (2 locations)
   - `product.html` (2 locations)

### Test the Payment Flow

Use Stripe test cards:
- Success: `4242 4242 4242 4242`
- Decline: `4000 0000 0000 9995`
- 3D Secure: `4000 0025 0000 3155`

## 🌐 Going Live

### Step 1: Get Live Stripe Keys
1. Go to Stripe Dashboard → Developers → API Keys
2. Toggle from "Test mode" to "Live mode"

### Step 2: Create Live Payment Link
1. In Stripe Dashboard → Payment Links
2. Create new payment link for £185
3. Set product name: "LUFF 0.5 Duffle - Pre-order"
4. Set shipping to "Free"
5. Add customer information collection
6. Copy the live payment link

### Step 3: Update Website
Replace test link with live link in:
- `index.html` (lines 47, 147)
- `product.html` (lines 32, 141)

### Step 4: Deploy
Push to main branch - Vercel will auto-deploy

## 🎯 Product Specifications

- **Product**: LUFF 0.5 Duffle
- **Price**: £70.00
- **Capacity**: 32L
- **Weight**: 1.2kg
- **Material**: 1000D Cordura
- **Warranty**: 6 Months
- **Delivery**: 6-8 weeks (pre-order)

## 📞 Support

For Stripe integration questions:
- Stripe Documentation: https://stripe.com/docs
- Stripe Support: https://support.stripe.com

## 📄 License

All rights reserved - LUFF 2024