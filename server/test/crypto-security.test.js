import { test, describe } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import {
  hashPassword,
  verifyPassword,
  generateAuthToken,
  verifyAuthToken,
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
  generateBookingReference,
} from "../src/utils/crypto.js";

describe("Crypto & Security Utilities", () => {
  test("generates and verifies bcrypt password hash", async () => {
    const raw = "SuperSecretPassword123!";
    const hashed = await hashPassword(raw);

    assert.notEqual(hashed, raw);
    assert.equal(typeof hashed, "string");
    assert.ok(hashed.startsWith("$2"));

    const isValid = await verifyPassword(raw, hashed);
    assert.equal(isValid, true);

    const isWrong = await verifyPassword("WrongPassword", hashed);
    assert.equal(isWrong, false);
  });

  test("generates and verifies JWT token with claims", () => {
    const payload = { userId: "user_123", email: "owner@hotel", role: "owner" };
    const token = generateAuthToken(payload);

    assert.equal(typeof token, "string");
    assert.equal(token.split(".").length, 3);

    const decoded = verifyAuthToken(token);
    assert.equal(decoded.userId, "user_123");
    assert.equal(decoded.email, "owner@hotel");
    assert.equal(decoded.role, "owner");
  });

  test("rejects tampered or invalid JWT token", () => {
    const invalidToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.invalidpayload.invalidsignature";
    const decoded = verifyAuthToken(invalidToken);
    assert.equal(decoded, null);
  });

  test("verifies Razorpay payment signature correctly using timingSafeEqual", () => {
    const secret = process.env.RAZORPAY_KEY_SECRET || "rzp_test_secret_placeholder";
    const orderId = "order_OqK9abc123";
    const paymentId = "pay_PqL8def456";

    // Expected signature: HMAC-SHA256(orderId + "|" + paymentId, secret)
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    const isValid = verifyRazorpayPaymentSignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: expectedSignature,
    });

    assert.equal(isValid, true);

    // Tampered signature must fail
    const isTampered = verifyRazorpayPaymentSignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: "deadbeef00112233445566778899aabbccddeeff00112233445566778899aabb",
    });

    assert.equal(isTampered, false);
  });

  test("verifies Razorpay webhook signature correctly", () => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET || "rzp_webhook_secret_placeholder";
    const rawBodyBuffer = Buffer.from(JSON.stringify({ event: "payment.captured", id: "evt_123" }), "utf8");

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBodyBuffer)
      .digest("hex");

    const isValid = verifyRazorpayWebhookSignature(rawBodyBuffer, expectedSignature);
    assert.equal(isValid, true);

    const isInvalid = verifyRazorpayWebhookSignature(rawBodyBuffer, "invalid_webhook_sig");
    assert.equal(isInvalid, false);
  });

  test("generates unique booking reference in HM-YYYY-XXXX or HMU-YYMM-XXXX format", () => {
    const ref1 = generateBookingReference();
    const ref2 = generateBookingReference();

    assert.notEqual(ref1, ref2);
    assert.match(ref1, /^HMU?-\d{4}-[A-Z0-9]{4}$/);
    assert.match(ref2, /^HMU?-\d{4}-[A-Z0-9]{4}$/);
  });
});
