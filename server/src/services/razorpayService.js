import Razorpay from "razorpay";
import { verifyRazorpayPaymentSignature, verifyRazorpayWebhookSignature } from "../utils/crypto.js";

let razorpayInstance = null;

function getCredentials() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID?.trim() || "",
    keySecret: process.env.RAZORPAY_KEY_SECRET?.trim() || "",
  };
}

export function isRazorpayConfigured() {
  const { keyId, keySecret } = getCredentials();
  return Boolean(
    keyId &&
      keySecret &&
      !keyId.includes("placeholder") &&
      !keyId.includes("YourKeyIdHere") &&
      !keySecret.includes("placeholder") &&
      !keySecret.includes("YourRazorpayKeySecretHere")
  );
}

export function getRazorpayClient() {
  if (!isRazorpayConfigured()) {
    const err = new Error(
      "Razorpay payment gateway is not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET."
    );
    err.status = 503;
    err.code = "PAYMENT_GATEWAY_UNCONFIGURED";
    throw err;
  }

  if (!razorpayInstance) {
    const { keyId, keySecret } = getCredentials();
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  return razorpayInstance;
}

/**
 * Creates a real Razorpay order in INR paise.
 */
export async function createOrder({ amountPaise, currency = "INR", receipt, notes = {} }) {
  const razorpay = getRazorpayClient();
  const order = await razorpay.orders.create({
    amount: Math.round(amountPaise),
    currency,
    receipt,
    notes,
  });

  return order;
}

export async function fetchOrder(orderId) {
  const razorpay = getRazorpayClient();
  return razorpay.orders.fetch(orderId);
}

export async function fetchPayment(paymentId) {
  const razorpay = getRazorpayClient();
  return razorpay.payments.fetch(paymentId);
}

export { verifyRazorpayPaymentSignature, verifyRazorpayWebhookSignature };
