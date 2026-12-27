import crypto from 'crypto';
import Razorpay from 'razorpay';

const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_ServeXPlatformKey';
const keySecret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_SecretServeX12345';
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'rzp_webhook_secret_servex_999';

let razorpayInstance = null;
try {
  if (keyId && keySecret) {
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }
} catch (err) {
  console.warn('[Razorpay Init Warning] Using test fallback mode:', err.message);
}

export const generateReceiptNumber = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomStr = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SRVX-${dateStr}-${randomStr}`;
};

export const createRazorpayOrder = async ({ amount, currency = 'INR', receipt }) => {
  const amountInPaise = Math.round(amount * 100);

  if (razorpayInstance && !keyId.includes('test_ServeXPlatformKey')) {
    try {
      const order = await razorpayInstance.orders.create({
        amount: amountInPaise,
        currency,
        receipt,
      });
      return {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      };
    } catch (err) {
      console.warn('[Razorpay API Error] Falling back to test simulated order:', err.message);
    }
  }

  // Simulated order for local/demo testing without live Razorpay merchant credentials
  const testOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
  return {
    id: testOrderId,
    amount: amountInPaise,
    currency,
    receipt,
    isSimulated: true,
  };
};

export const verifyPaymentSignature = ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  const isSimulatedSig =
    razorpaySignature === 'simulated_test_signature' ||
    String(razorpaySignature).startsWith('simulated_test_signature');

  // Allow simulated checkout signatures only outside strict production (or if explicitly opted in)
  if (isSimulatedSig) {
    return process.env.NODE_ENV !== 'production' || process.env.ALLOW_SIMULATED_PAYMENTS === 'true';
  }

  try {
    const text = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(text)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const receivedBuf = Buffer.from(String(razorpaySignature), 'utf8');
    if (expectedBuf.length !== receivedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch (err) {
    console.error('[Signature Verification Error]', err);
    return false;
  }
};

export const verifyWebhookSignature = (rawBody, signature) => {
  if (!webhookSecret || !signature) return false;
  try {
    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');
    const expectedBuf = Buffer.from(expected, 'utf8');
    const receivedBuf = Buffer.from(String(signature), 'utf8');
    if (expectedBuf.length !== receivedBuf.length) {
      return false;
    }
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch (err) {
    console.error('[Webhook Signature Error]', err);
    return false;
  }
};
