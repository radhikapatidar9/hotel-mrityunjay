import { Router } from "express";
import {
  createOrderController,
  verifyPaymentController,
  retryPaymentController,
  paymentFailedController,
  getMyBookingsController,
  getBookingDetails,
  cancelBookingController,
} from "../controllers/bookingController.js";
import { calculatePricing } from "../controllers/pricingController.js";
import { handleRazorpayWebhook } from "../controllers/webhookController.js";
import { strictLimiter } from "../middleware/rateLimiter.js";
import { requireCustomerAuth, optionalCustomerAuth } from "../middleware/auth.js";

const router = Router();

// Customer authenticated bookings list (MUST be before /:reference)
router.get("/my-bookings", requireCustomerAuth, getMyBookingsController);

// Server-side price quote
router.post("/price", calculatePricing);

// Booking order creation & payment retry (Strict rate limiting)
router.post("/create-order", strictLimiter, optionalCustomerAuth, createOrderController);
router.post("/retry-payment", strictLimiter, optionalCustomerAuth, retryPaymentController);

// Payment verification & failure reporting
router.post("/verify", strictLimiter, verifyPaymentController);
router.post("/verify-payment", strictLimiter, verifyPaymentController);
router.post("/payment-failed", strictLimiter, paymentFailedController);

// Razorpay webhook
router.post("/webhook", handleRazorpayWebhook);

// Booking tracking & cancellation
router.get("/track/:reference", optionalCustomerAuth, getBookingDetails);
router.post("/cancel", strictLimiter, optionalCustomerAuth, cancelBookingController);

// Booking lookup, retry & cancel by reference
router.get("/:reference", optionalCustomerAuth, getBookingDetails);
router.post("/:reference/cancel", strictLimiter, optionalCustomerAuth, cancelBookingController);
router.post("/:reference/retry-payment", strictLimiter, optionalCustomerAuth, retryPaymentController);

export default router;
