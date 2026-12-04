import { verifyRazorpayWebhookSignature } from "../utils/crypto.js";
import { confirmBookingInventory, releaseBookingHold } from "../services/inventoryService.js";
import { sendBookingConfirmation } from "../services/emailService.js";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Coupon from "../models/Coupon.js";
import Customer from "../models/Customer.js";
import { BOOKING_STATUS, PAYMENT_STATUS } from "../config/constants.js";

/**
 * Razorpay Webhook Listener
 * - Raw body HMAC-SHA256 verification
 * - Duplicate webhook deduplication (via x-razorpay-event-id / event+paymentId)
 * - Out-of-order safety (delayed payment.failed cannot cancel confirmed booking)
 */
export async function handleRazorpayWebhook(req, res, next) {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const eventIdHeader = req.headers["x-razorpay-event-id"];

    const rawBody = req.rawBody || req.body;
    const isValid = verifyRazorpayWebhookSignature({ rawBody, signature });

    if (!isValid) {
      console.warn("[Webhook] Invalid or missing Razorpay webhook signature rejected.");
      return res.status(400).json({ error: "Invalid webhook signature." });
    }

    const eventData = req.body || {};
    const eventType = eventData.event;
    const paymentEntity = eventData.payload?.payment?.entity;

    if (!paymentEntity) {
      return res.status(200).json({ received: true, ignored: "No payment entity found" });
    }

    const orderId = paymentEntity.order_id;
    const paymentId = paymentEntity.id;
    const dedupeKey = eventIdHeader || `${eventType}:${paymentId}`;

    const payment = await Payment.findOne({ razorpayOrderId: orderId });
    if (!payment) {
      console.warn(`[Webhook] No internal payment record found for order ${orderId}`);
      return res.status(200).json({ received: true, note: "Order record not found" });
    }

    // Deduplicate identical webhook deliveries
    const alreadyProcessed = payment.webhookEvents?.some(
      (ev) => ev.payloadId === dedupeKey || (ev.event === eventType && ev.payloadId === paymentId)
    );
    if (alreadyProcessed) {
      return res.status(200).json({ received: true, duplicate: true, orderId });
    }

    const booking = await Booking.findById(payment.booking).populate("roomType");
    if (!booking) {
      return res.status(200).json({ received: true, note: "Booking record not found" });
    }

    payment.webhookEvents.push({
      event: eventType,
      receivedAt: new Date(),
      payloadId: dedupeKey,
    });

    if (eventType === "payment.captured") {
      if (
        booking.status === BOOKING_STATUS.CONFIRMED ||
        booking.status === BOOKING_STATUS.CHECKED_IN ||
        booking.status === BOOKING_STATUS.CHECKED_OUT ||
        booking.status === BOOKING_STATUS.COMPLETED
      ) {
        payment.status = PAYMENT_STATUS.CAPTURED;
        payment.razorpayPaymentId = paymentId;
        await payment.save();
        return res.status(200).json({ status: "already_confirmed", orderId });
      }

      await confirmBookingInventory(booking);

      booking.status = BOOKING_STATUS.CONFIRMED;
      booking.paymentStatus = PAYMENT_STATUS.PAID;
      booking.razorpayOrderId = orderId;
      booking.razorpayPaymentId = paymentId;
      booking.paymentVerified = true;
      booking.paymentVerifiedAt = new Date();
      booking.pricing.advancePaidPaise = booking.pricing.totalAmountPaise;
      booking.pricing.remainingAmountPaise = 0;
      await booking.save();

      payment.status = PAYMENT_STATUS.CAPTURED;
      payment.razorpayPaymentId = paymentId;
      payment.method = paymentEntity.method;
      payment.vpa = paymentEntity.vpa;
      payment.bank = paymentEntity.bank;
      payment.wallet = paymentEntity.wallet;
      await payment.save();

      if (booking.pricing?.couponCode) {
        await Coupon.updateOne({ code: booking.pricing.couponCode }, { $inc: { usesCount: 1 } });
      }

      await Customer.updateOne(
        { email: booking.guestEmail },
        { $inc: { totalBookings: 1 }, $set: { lastBookingDate: new Date() } }
      );

      sendBookingConfirmation(booking, payment).catch((err) => {
        console.error("[Webhook Email Error]", err.message);
      });

      return res.status(200).json({ status: "confirmed", bookingReference: booking.bookingReference });
    }

    if (eventType === "payment.failed") {
      if (
        booking.status === BOOKING_STATUS.CONFIRMED ||
        booking.status === BOOKING_STATUS.CHECKED_IN ||
        booking.status === BOOKING_STATUS.CHECKED_OUT ||
        booking.status === BOOKING_STATUS.COMPLETED
      ) {
        await payment.save();
        return res.status(200).json({
          status: "ignored",
          note: "Booking already confirmed; delayed failure event ignored.",
        });
      }

      if (booking.status === BOOKING_STATUS.HOLD || booking.status === BOOKING_STATUS.PENDING) {
        booking.paymentStatus = PAYMENT_STATUS.FAILED;
        await releaseBookingHold(booking, BOOKING_STATUS.CANCELLED);
      }

      payment.status = PAYMENT_STATUS.FAILED;
      payment.errorDetails = { description: paymentEntity.error_description || "Payment failed at gateway" };
      await payment.save();

      return res.status(200).json({ status: "hold_released", bookingReference: booking.bookingReference });
    }

    await payment.save();
    res.status(200).json({ received: true, event: eventType });
  } catch (err) {
    next(err);
  }
}
