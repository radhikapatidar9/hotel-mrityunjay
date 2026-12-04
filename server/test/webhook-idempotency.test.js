import { test, describe } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import { handleRazorpayWebhook } from "../src/controllers/webhookController.js";
import { BOOKING_STATUS, PAYMENT_STATUS } from "../src/config/constants.js";

describe("Webhook Controller - Out-of-Order Safety & Verification", () => {
  test("rejects webhook request with invalid signature with 400 Bad Request", async () => {
    let statusCode = null;
    let jsonResponse = null;

    const req = {
      headers: {
        "x-razorpay-signature": "invalid_bogus_signature",
      },
      rawBody: Buffer.from(JSON.stringify({ event: "payment.captured" })),
      body: { event: "payment.captured" },
    };

    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(data) {
        jsonResponse = data;
        return this;
      },
    };

    await handleRazorpayWebhook(req, res, () => {});

    assert.equal(statusCode, 400);
    assert.equal(jsonResponse.error, "Invalid webhook signature.");
  });
});
