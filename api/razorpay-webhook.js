import Razorpay from 'razorpay';
import {
  sendFanPagePaymentEmailsOnce,
  verifyRazorpayWebhookSignature,
  formatIST,
} from './_fanPageEmail.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req) {
  if (typeof req.body === 'string') return req.body;
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error('[razorpay-webhook] RAZORPAY_WEBHOOK_SECRET is not configured.');
    return res.status(500).json({ message: 'Webhook secret not configured.' });
  }

  try {
    const rawBody = await readRawBody(req);
    const signature = req.headers['x-razorpay-signature'];

    if (!verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
      console.warn('[razorpay-webhook] Invalid webhook signature.');
      return res.status(400).json({ message: 'Invalid webhook signature.' });
    }

    const event = JSON.parse(rawBody);
    const eventName = event?.event;

    if (eventName !== 'payment.captured' && eventName !== 'order.paid') {
      return res.status(200).json({ received: true, ignored: eventName });
    }

    const paymentEntity = event?.payload?.payment?.entity || {};
    const orderEntity = event?.payload?.order?.entity || {};
    const orderId = paymentEntity.order_id || orderEntity.id;
    const paymentId = paymentEntity.id;

    if (!orderId || !paymentId) {
      return res.status(200).json({ received: true, ignored: 'missing_ids' });
    }

    let notes = orderEntity.notes || paymentEntity.notes || {};

    // Fetch order from Razorpay if notes are incomplete
    if (
      (!notes.product_id || !notes.buyer_email) &&
      process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET
    ) {
      try {
        const razorpay = new Razorpay({
          key_id: process.env.RAZORPAY_KEY_ID,
          key_secret: process.env.RAZORPAY_KEY_SECRET,
        });
        const order = await razorpay.orders.fetch(orderId);
        notes = { ...notes, ...(order?.notes || {}) };
      } catch (err) {
        console.warn('[razorpay-webhook] Failed to fetch order:', err.message);
      }
    }

    if (notes.product_id !== 'fan-page-automation') {
      return res.status(200).json({ received: true, ignored: 'other_product' });
    }

    const result = await sendFanPagePaymentEmailsOnce({
      orderId,
      paymentId,
      name: notes.buyer_name,
      email: notes.buyer_email || paymentEntity.email,
      phone: notes.buyer_phone || paymentEntity.contact,
      socialLink: notes.social_link,
      dateIST: formatIST(),
    });

    return res.status(200).json({
      received: true,
      status: 'paid',
      alreadySent: result.alreadySent,
    });
  } catch (err) {
    console.error('[razorpay-webhook] Unexpected error:', err);
    return res.status(500).json({ message: 'Webhook handler error.' });
  }
}
