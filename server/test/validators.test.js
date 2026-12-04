import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { createBookingOrderSchema, verifyPaymentSchema } from "../src/validators/bookingValidator.js";

describe("Booking Validation Schemas (Zod)", () => {
  test("accepts valid booking order payload", () => {
    const validPayload = {
      roomId: "deluxe",
      checkIn: "2026-03-01",
      checkOut: "2026-03-03",
      adults: 2,
      children: 0,
      roomQuantity: 1,
      guest: {
        name: "Rahul Sharma",
        phone: "9876543210",
        email: "rahul@example.com",
        city: "Indore",
        eta: "12 PM – 4 PM",
        gst: "",
        req: "Ground floor if available",
      },
      couponCode: "DARSHAN10",
    };

    const result = createBookingOrderSchema.safeParse(validPayload);
    assert.equal(result.success, true);
  });

  test("rejects invalid 9-digit or malformed phone number", () => {
    const invalidPayload = {
      roomId: "deluxe",
      checkIn: "2026-03-01",
      checkOut: "2026-03-03",
      guest: {
        name: "Rahul Sharma",
        phone: "12345", // Invalid phone
        email: "rahul@example.com",
      },
    };

    const result = createBookingOrderSchema.safeParse(invalidPayload);
    assert.equal(result.success, false);
    const phoneError = result.error.errors.find((e) => e.path.includes("phone"));
    assert.ok(phoneError);
    assert.match(phoneError.message, /valid 10-digit Indian mobile number/);
  });

  test("rejects invalid email address", () => {
    const invalidPayload = {
      roomId: "deluxe",
      checkIn: "2026-03-01",
      checkOut: "2026-03-03",
      guest: {
        name: "Rahul Sharma",
        phone: "9876543210",
        email: "not-an-email",
      },
    };

    const result = createBookingOrderSchema.safeParse(invalidPayload);
    assert.equal(result.success, false);
    const emailError = result.error.errors.find((e) => e.path.includes("email"));
    assert.ok(emailError);
  });

  test("validates verifyPayment payload schema", () => {
    const validVerify = {
      bookingReference: "HM-2026-A1B2",
      orderId: "order_123456",
      paymentId: "pay_123456",
      signature: "sig_123456",
    };

    const result = verifyPaymentSchema.safeParse(validVerify);
    assert.equal(result.success, true);

    const missingSig = {
      bookingReference: "HM-2026-A1B2",
      orderId: "order_123456",
      paymentId: "pay_123456",
    };
    const badResult = verifyPaymentSchema.safeParse(missingSig);
    assert.equal(badResult.success, false);
  });
});
