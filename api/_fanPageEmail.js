import crypto from 'crypto';
import nodemailer from 'nodemailer';
import Razorpay from 'razorpay';

// In-memory deduplication set for fast same-instance checks (supplemented by Razorpay order notes)
const sentPaymentIds = new Set();

export function sanitizeText(value, maxLength = 300) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatIST(date = new Date()) {
  return `${date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })} IST`;
}

export function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER || 'buddytezzai@gmail.com',
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
}

async function sendMailWithRetry(transporter, mailOptions, retries = 1) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await transporter.sendMail(mailOptions);
    } catch (err) {
      lastError = err;
      console.error(`[email] Attempt ${attempt + 1} failed:`, err.message);
    }
  }
  throw lastError;
}

function wrapEmailLayout({ title, subtitle, bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f7fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f7fb;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="padding:24px 24px 16px;border-bottom:3px solid #358CFF;background-color:#ffffff;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <img src="https://buddytezzai.com/images/logo.png" alt="Buddy Tezz AI" width="36" height="36" style="display:inline-block;vertical-align:middle;border-radius:6px;background-color:#0f172a;padding:4px;" />
                    <span style="font-size:18px;font-weight:700;color:#0f172a;vertical-align:middle;margin-left:10px;">Buddy Tezz AI</span>
                  </td>
                </tr>
              </table>
              <h1 style="margin:16px 0 4px;font-size:22px;line-height:1.3;color:#0f172a;">${escapeHtml(title)}</h1>
              ${subtitle ? `<p style="margin:0;font-size:14px;color:#358CFF;font-weight:600;">${escapeHtml(subtitle)}</p>` : ''}
            </td>
          </tr>
          <tr>
            <td style="padding:24px;font-size:15px;line-height:1.65;color:#1e293b;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px;background-color:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
              Buddy Tezz AI · <a href="https://buddytezzai.com" style="color:#358CFF;text-decoration:none;">buddytezzai.com</a> · <a href="mailto:buddytezzai@gmail.com" style="color:#358CFF;text-decoration:none;">buddytezzai@gmail.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendFanPageLeadEmail({ name, email, phone, socialLink, dateIST }) {
  const cleanName = sanitizeText(name, 120);
  const cleanEmail = sanitizeText(email, 160);
  const cleanPhone = sanitizeText(phone, 40);
  const cleanLink = sanitizeText(socialLink, 300) || 'Not provided';
  const cleanDate = dateIST || formatIST();

  const transporter = createTransporter();

  const bodyHtml = `
    <p style="margin:0 0 16px;">A new client submitted their details for <strong>Fan page automation</strong>.</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;width:38%;border-bottom:1px solid #e2e8f0;">Name</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(cleanName)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Email</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><a href="mailto:${escapeHtml(cleanEmail)}" style="color:#358CFF;text-decoration:none;">${escapeHtml(cleanEmail)}</a></td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Phone (WhatsApp)</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(cleanPhone)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">YouTube / Instagram</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(cleanLink)}</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Date &amp; Time</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(cleanDate)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;">Status</td>
        <td style="padding:10px 14px;color:#358CFF;font-weight:700;">payment pending</td>
      </tr>
    </table>
  `;

  await sendMailWithRetry(transporter, {
    from: '"Buddy Tezz AI Website" <buddytezzai@gmail.com>',
    to: 'buddytezzai@gmail.com',
    replyTo: cleanEmail,
    subject: `New lead: Fan page automation - ${cleanName}`,
    html: wrapEmailLayout({
      title: 'New Lead: Fan page automation',
      subtitle: 'Status: payment pending',
      bodyHtml,
    }),
    text: `New lead: Fan page automation\n\nName: ${cleanName}\nEmail: ${cleanEmail}\nPhone (WhatsApp): ${cleanPhone}\nYouTube or Instagram link: ${cleanLink}\nDate: ${cleanDate}\nStatus: payment pending`,
  });
}

export async function sendFanPagePaymentEmailsOnce({
  orderId,
  paymentId,
  name,
  email,
  phone,
  socialLink,
  dateIST,
}) {
  if (!paymentId) {
    throw new Error('Missing paymentId for Fan page automation confirmation.');
  }

  // 1. Fast in-memory check
  if (sentPaymentIds.has(paymentId)) {
    return { alreadySent: true };
  }

  // 2. Cross-lambda check via Razorpay Order notes (when keys are configured)
  let razorpay = null;
  let existingNotes = {};
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET && orderId && !String(orderId).startsWith('order_DEV_')) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
    try {
      const order = await razorpay.orders.fetch(orderId);
      existingNotes = order?.notes || {};
      if (existingNotes.confirmation_sent === 'true') {
        sentPaymentIds.add(paymentId);
        return { alreadySent: true };
      }
    } catch (err) {
      console.warn('[fan-page-email] Could not fetch Razorpay order notes:', err.message);
    }
  }

  // Mark as sent before sending to prevent race conditions between verify-payment and webhook
  sentPaymentIds.add(paymentId);
  if (razorpay && orderId && !String(orderId).startsWith('order_DEV_')) {
    try {
      await razorpay.orders.edit(orderId, {
        notes: {
          ...existingNotes,
          confirmation_sent: 'true',
          payment_id: paymentId,
          status: 'paid',
        },
      });
    } catch (err) {
      console.warn('[fan-page-email] Could not update Razorpay order notes:', err.message);
    }
  }

  const cleanName = sanitizeText(name || existingNotes.buyer_name, 120) || 'there';
  const cleanEmail = sanitizeText(email || existingNotes.buyer_email, 160);
  const cleanPhone = sanitizeText(phone || existingNotes.buyer_phone, 40) || 'Not provided';
  const cleanLink = sanitizeText(socialLink || existingNotes.social_link, 300) || 'Not provided';
  const cleanOrderId = sanitizeText(orderId, 100);
  const cleanPaymentId = sanitizeText(paymentId, 100);
  const cleanDate = dateIST || formatIST();

  if (!cleanEmail) {
    console.error('[fan-page-email] Missing client email for payment:', cleanPaymentId);
    return { alreadySent: false, error: 'Missing client email' };
  }

  const transporter = createTransporter();

  const clientText = `Hi ${cleanName},

Thank you. We have received your payment for Fan page automation.

Plan: 20 fan pages (10 YouTube and 10 Instagram)
Amount paid: ₹29,500 (₹25,000 + ₹4,500 GST) for the first month
Payment ID: ${cleanPaymentId}
Date: ${cleanDate}

What happens next:
1. We contact you to set up your kick-off call.
2. We agree on your niche, tone and posting times.
3. We connect your 20 pages and you share your clips.
4. Posting starts.

If you have any questions, just reply to this email.

Buddy Tezz AI
buddytezzai.com`;

  const clientBodyHtml = `
    <p style="margin:0 0 14px;">Hi <strong>${escapeHtml(cleanName)}</strong>,</p>
    <p style="margin:0 0 18px;">Thank you. We have received your payment for <strong>Fan page automation</strong>.</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;margin-bottom:20px;">
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;width:36%;border-bottom:1px solid #e2e8f0;">Plan</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">20 fan pages (10 YouTube and 10 Instagram)</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Amount paid</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><strong>₹29,500</strong> (₹25,000 + ₹4,500 GST) for the first month</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Payment ID</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;font-family:monospace;">${escapeHtml(cleanPaymentId)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;">Date</td>
        <td style="padding:10px 14px;color:#0f172a;">${escapeHtml(cleanDate)}</td>
      </tr>
    </table>
    <p style="margin:0 0 8px;font-weight:700;color:#0f172a;">What happens next:</p>
    <ol style="margin:0 0 18px;padding-left:20px;color:#334155;">
      <li style="margin-bottom:6px;">We contact you to set up your kick-off call.</li>
      <li style="margin-bottom:6px;">We agree on your niche, tone and posting times.</li>
      <li style="margin-bottom:6px;">We connect your 20 pages and you share your clips.</li>
      <li>Posting starts.</li>
    </ol>
    <p style="margin:0 0 16px;">If you have any questions, just reply to this email.</p>
    <p style="margin:0;font-weight:600;color:#0f172a;">Buddy Tezz AI<br /><a href="https://buddytezzai.com" style="color:#358CFF;text-decoration:none;font-weight:500;">buddytezzai.com</a></p>
  `;

  const adminBodyHtml = `
    <p style="margin:0 0 16px;">Payment verified for <strong>Fan page automation</strong>.</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;border:1px solid #e2e8f0;border-radius:8px;overflow:hidden;">
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;width:38%;border-bottom:1px solid #e2e8f0;">Name</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(cleanName)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Email</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><a href="mailto:${escapeHtml(cleanEmail)}" style="color:#358CFF;text-decoration:none;">${escapeHtml(cleanEmail)}</a></td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Phone (WhatsApp)</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(cleanPhone)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">YouTube / Instagram</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(cleanLink)}</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Amount</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;"><strong>₹29,500</strong> (₹25,000 + ₹4,500 GST)</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Payment ID</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;font-family:monospace;">${escapeHtml(cleanPaymentId)}</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Order ID</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;font-family:monospace;">${escapeHtml(cleanOrderId)}</td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-weight:600;color:#334155;border-bottom:1px solid #e2e8f0;">Date &amp; Time</td>
        <td style="padding:10px 14px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${escapeHtml(cleanDate)}</td>
      </tr>
      <tr style="background-color:#f8fafc;">
        <td style="padding:10px 14px;font-weight:600;color:#334155;">Status</td>
        <td style="padding:10px 14px;color:#358CFF;font-weight:700;">paid</td>
      </tr>
    </table>
  `;

  try {
    await sendMailWithRetry(transporter, {
      from: '"Buddy Tezz AI" <buddytezzai@gmail.com>',
      replyTo: 'buddytezzai@gmail.com',
      to: cleanEmail,
      subject: 'Payment received: Fan page automation',
      html: wrapEmailLayout({
        title: 'Payment received',
        subtitle: 'Fan page automation · 20 pages',
        bodyHtml: clientBodyHtml,
      }),
      text: clientText,
    });
  } catch (err) {
    console.error('[fan-page-email] Client confirmation email failed after retry:', err);
  }

  try {
    await sendMailWithRetry(transporter, {
      from: '"Buddy Tezz AI Website" <buddytezzai@gmail.com>',
      replyTo: cleanEmail,
      to: 'buddytezzai@gmail.com',
      subject: `Payment received: ₹29,500 - ${cleanName}`,
      html: wrapEmailLayout({
        title: 'Payment received: ₹29,500',
        subtitle: `Fan page automation · ${cleanName}`,
        bodyHtml: adminBodyHtml,
      }),
      text: `Payment received: ₹29,500 - ${cleanName}\n\nName: ${cleanName}\nEmail: ${cleanEmail}\nPhone: ${cleanPhone}\nYouTube/Instagram: ${cleanLink}\nAmount: ₹29,500\nPayment ID: ${cleanPaymentId}\nOrder ID: ${cleanOrderId}\nDate: ${cleanDate}\nStatus: paid`,
    });
  } catch (err) {
    console.error('[fan-page-email] Admin payment email failed after retry:', err);
  }

  return { alreadySent: false, clientEmail: cleanEmail };
}

export function verifyRazorpayWebhookSignature(rawBody, signature, secret) {
  if (!rawBody || !signature || !secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  const sigBuf = Buffer.from(String(signature), 'utf8');
  const expBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}
