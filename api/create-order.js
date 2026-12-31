import Razorpay from 'razorpay';
import { sanitizeText } from './_fanPageEmail.js';

// Product catalog — update price/name here when you're ready
const PRODUCTS = {
  'ai-automation-playbook': {
    name: 'Personal Budget Tracker Template',
    priceINR: 9900, // in paise — ₹99
    priceUSD: 199,  // in cents — $1.99
    filename: 'Personal_Budget_Tracker_Template.xlsx',
  },
  'fan-page-automation': {
    name: 'Fan page automation: 20 pages (First Month)',
    priceINR: 2950000, // in paise — ₹29,500 (₹25,000 + 18% GST)
    inrOnly: true,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const {
    productId = 'ai-automation-playbook',
    currency = 'INR',
    buyerName,
    buyerEmail,
    buyerPhone,
    socialLink,
  } = req.body || {};

  const product = PRODUCTS[productId];
  if (!product) {
    return res.status(400).json({ message: 'Product not found.' });
  }

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    console.error('Razorpay keys not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your environment variables.');
    return res.status(500).json({ message: 'Payment gateway not configured. Please contact support.' });
  }

  const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });

  const resolvedCurrency = product.inrOnly ? 'INR' : (currency === 'USD' ? 'USD' : 'INR');
  const amount = resolvedCurrency === 'USD' ? product.priceUSD : product.priceINR;

  const notes = {
    product_id: productId,
    product_name: product.name,
  };

  if (productId === 'fan-page-automation') {
    notes.buyer_name = sanitizeText(buyerName, 120);
    notes.buyer_email = sanitizeText(buyerEmail, 160);
    notes.buyer_phone = sanitizeText(buyerPhone, 40);
    notes.social_link = sanitizeText(socialLink, 250);
    notes.status = 'payment pending';
    notes.confirmation_sent = 'false';
  }

  try {
    const order = await razorpay.orders.create({
      amount,
      currency: resolvedCurrency,
      receipt: `receipt_${productId}_${Date.now()}`,
      notes,
    });

    return res.status(200).json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      productName: product.name,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('Razorpay order creation failed:', error);
    return res.status(500).json({ message: 'Failed to create payment order.', details: error.message });
  }
}
