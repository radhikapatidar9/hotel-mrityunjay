import { Router } from "express";
import {
  createOrderController,
  verifyPaymentController,
  paymentFailedController,
} from "../controllers/bookingController.js";
import { handleRazorpayWebhook } from "../controllers/webhookController.js";
import { optionalCustomerAuth } from "../middleware/auth.js";
import { bookingLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/create-order", bookingLimiter, optionalCustomerAuth, createOrderController);
router.post("/verify", bookingLimiter, verifyPaymentController);
router.post("/failure", bookingLimiter, paymentFailedController);
router.post("/webhook", handleRazorpayWebhook);

export default router;
