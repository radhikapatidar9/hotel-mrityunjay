import {
  createBookingOrderSchema,
  verifyPaymentSchema,
  paymentFailureSchema,
} from "../validators/bookingValidator.js";
import { calculatePrice } from "../services/pricingService.js";
import {
  acquireBookingHoldAtomic,
  confirmBookingInventory,
  releaseBookingHold,
  releaseConfirmedBookingInventory,
} from "../services/inventoryService.js";
import { createOrder, verifyRazorpayPaymentSignature } from "../services/razorpayService.js";
import { sendBookingConfirmation, sendBookingCancellation } from "../services/emailService.js";
import { generateBookingReference } from "../utils/crypto.js";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Customer from "../models/Customer.js";
import Coupon from "../models/Coupon.js";
import { BOOKING_STATUS, PAYMENT_STATUS } from "../config/constants.js";

/**
 * 1. Create Booking Order & Atomic 15-Minute Inventory Hold
 */
export async function createOrderController(req, res, next) {
  try {
    const parseResult = createBookingOrderSchema.safeParse(req.body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({ error: errorMsg });
    }

    const {
      roomId,
      checkIn,
      checkOut,
      adults,
      children,
      roomQuantity = 1,
      extraBeds = 0,
      guest,
      couponCode,
    } = parseResult.data;

    // 1. Calculate price deterministically on server (zero trust for frontend amounts)
    const price = await calculatePrice({
      roomTypeCode: roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      adults,
      children,
      roomQuantity,
      extraBeds,
      couponCode,
    });

    const bookingReference = generateBookingReference();

    // 2. Atomic 15-minute inventory hold + Booking record creation
    const holdResult = await acquireBookingHoldAtomic({
      bookingReference,
      roomTypeCode: roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      roomQuantity,
      customerId: req.customer?._id || null,
      guest: {
        name: guest.name,
        phone: guest.phone,
        email: guest.email,
        city: guest.city,
        eta: guest.eta,
        gstNumber: guest.gst,
        specialRequests: guest.req,
      },
      pricing: {
        roomQuantity: price.roomQuantity,
        pricePerRoomPerNightPaise: price.pricePerRoomPerNightPaise,
        baseAmountPaise: price.baseAmountPaise,
        weekendSurchargePaise: price.weekendSurchargePaise,
        extraBedAmountPaise: price.extraBedAmountPaise,
        extraBedPerNight: price.extraBedPerNight,
        discountPaise: price.discountPaise,
        couponCode: price.couponCode,
        gstRate: price.gstRate,
        gstPaise: price.gstPaise,
        totalAmountPaise: price.totalAmountPaise,
        nightlyBreakdown: price.nightlyBreakdown,
        adults: price.adults,
        children: price.children,
        extraBeds: price.extraBeds,
      },
      source: "Website",
    });

    const booking = holdResult.booking;

    // 3. Upsert Customer Record and link booking
    try {
      const cust = await Customer.findOneAndUpdate(
        { email: guest.email.toLowerCase() },
        {
          name: guest.name.trim(),
          phone: guest.phone.trim(),
          city: guest.city || "",
          gstNumber: guest.gst || "",
          lastBookingDate: new Date(),
        },
        { upsert: true, new: true }
      );
      if (cust && !booking.customer) {
        booking.customer = cust._id;
      }
    } catch {
      // Non-blocking customer upsert
    }

    // 4. Create Real Razorpay Order (or roll back hold on failure)
    let razorpayOrder;
    try {
      razorpayOrder = await createOrder({
        amountPaise: price.totalAmountPaise,
        currency: "INR",
        receipt: bookingReference,
        notes: {
          bookingReference,
          roomName: price.room.name,
          checkIn,
          checkOut,
          guestName: guest.name,
          guestPhone: guest.phone,
        },
      });
    } catch (rzpErr) {
      await releaseBookingHold(booking, BOOKING_STATUS.CANCELLED);
      throw rzpErr;
    }

    // 5. Persist Razorpay Order ID on Booking and create Payment record
    try {
      booking.razorpayOrderId = razorpayOrder.id;
      await booking.save();

      await Payment.create({
        booking: booking._id,
        bookingReference,
        razorpayOrderId: razorpayOrder.id,
        amountPaise: price.totalAmountPaise,
        currency: "INR",
        status: PAYMENT_STATUS.CREATED,
      });
    } catch (dbErr) {
      await releaseBookingHold(booking, BOOKING_STATUS.CANCELLED);
      throw dbErr;
    }

    res.status(201).json({
      success: true,
      bookingReference,
      bookingId: booking._id,
      orderId: razorpayOrder.id,
      amountPaise: price.totalAmountPaise,
      currency: "INR",
      price,
      keyId: process.env.RAZORPAY_KEY_ID,
      holdExpiresAt: holdResult.holdExpiresAt,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 2. Verify Razorpay Payment Signature & Confirm Booking (Idempotent)
 */
export async function verifyPaymentController(req, res, next) {
  try {
    const parseResult = verifyPaymentSchema.safeParse(req.body);
    if (!parseResult.success) {
      const errorMsg = parseResult.error.errors.map((e) => e.message).join(", ");
      return res.status(400).json({ error: errorMsg });
    }

    const { bookingReference, orderId, paymentId, signature, paymentMethod } = parseResult.data;
    const cleanRef = bookingReference.trim().toUpperCase();

    const booking = await Booking.findOne({ bookingReference: cleanRef }).populate("roomType");
    if (!booking) {
      return res.status(404).json({ error: "Booking reference not found." });
    }

    // Verify order/booking consistency to prevent order-substitution attacks
    const payment = await Payment.findOne({ razorpayOrderId: orderId });
    if (!payment || payment.bookingReference !== cleanRef) {
      return res.status(400).json({
        error: "Order ID does not match this booking reference.",
      });
    }

    // Verify Payment Signature (Timing-safe HMAC-SHA256)
    const isValidSignature = verifyRazorpayPaymentSignature({
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    });

    if (!isValidSignature) {
      payment.status = PAYMENT_STATUS.FAILED;
      payment.errorDetails = { reason: "Invalid HMAC-SHA256 signature" };
      await payment.save();

      if (booking.status === BOOKING_STATUS.HOLD || booking.status === BOOKING_STATUS.PENDING) {
        booking.paymentStatus = PAYMENT_STATUS.FAILED;
        await releaseBookingHold(booking, BOOKING_STATUS.CANCELLED);
      }

      return res.status(400).json({
        error: "Invalid Razorpay payment signature. Payment verification rejected.",
      });
    }

    // Idempotency: If booking is already confirmed, return success immediately without double-counting inventory
    if (
      booking.status === BOOKING_STATUS.CONFIRMED ||
      booking.status === BOOKING_STATUS.CHECKED_IN ||
      booking.status === BOOKING_STATUS.CHECKED_OUT ||
      booking.status === BOOKING_STATUS.COMPLETED
    ) {
      return res.json({
        success: true,
        message: "Booking is already confirmed.",
        bookingReference: cleanRef,
        bookingId: booking._id,
        status: booking.status,
        guestName: booking.guestName,
        nights: booking.nights,
        checkIn: booking.checkInDate,
        checkOut: booking.checkOutDate,
        totalAmountPaise: booking.pricing.totalAmountPaise,
      });
    }

    // Check if hold already expired
    if (
      booking.status === BOOKING_STATUS.EXPIRED ||
      (booking.status === BOOKING_STATUS.HOLD && booking.holdExpiresAt && booking.holdExpiresAt < new Date())
    ) {
      if (booking.status === BOOKING_STATUS.HOLD) {
        await releaseBookingHold(booking, BOOKING_STATUS.EXPIRED);
      }
      return res.status(410).json({
        error: "Booking hold expired before payment was verified. Inventory has been released.",
      });
    }

    // Confirm Booking & Move Inventory from Held to Booked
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

    // Update Payment Record
    payment.razorpayPaymentId = paymentId;
    payment.razorpaySignature = signature;
    payment.status = PAYMENT_STATUS.CAPTURED;
    payment.method = paymentMethod || "online";
    await payment.save();

    // Increment coupon usage count if applied
    if (booking.pricing?.couponCode) {
      await Coupon.updateOne({ code: booking.pricing.couponCode }, { $inc: { usesCount: 1 } });
    }

    // Update Customer Total Bookings
    await Customer.updateOne(
      { email: booking.guestEmail },
      { $inc: { totalBookings: 1 }, $set: { lastBookingDate: new Date() } }
    );

    // Asynchronously dispatch Resend confirmation + owner alert emails (booking preserved even if email fails)
    sendBookingConfirmation(booking, payment).catch((err) => {
      console.error("[Email Dispatch Error]", err.message);
    });

    res.json({
      success: true,
      message: "Payment verified and booking confirmed successfully.",
      bookingReference: booking.bookingReference,
      bookingId: booking._id,
      guestName: booking.guestName,
      nights: booking.nights,
      checkIn: booking.checkInDate,
      checkOut: booking.checkOutDate,
      totalAmountPaise: booking.pricing.totalAmountPaise,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 2b. Retry Payment for an Existing Unexpired Hold Booking
 */
export async function retryPaymentController(req, res, next) {
  try {
    const reference = (req.params.reference || req.body?.bookingReference || "").trim().toUpperCase();
    if (!reference) {
      return res.status(400).json({ error: "Booking reference is required." });
    }

    const booking = await Booking.findOne({ bookingReference: reference }).populate("roomType");
    if (!booking) {
      return res.status(404).json({ error: "Booking reference not found." });
    }

    if (!isBookingAuthorized(booking, req)) {
      return res.status(403).json({ error: "Unauthorized to retry payment for this booking." });
    }

    if (booking.status === BOOKING_STATUS.CONFIRMED) {
      return res.status(409).json({ error: "This booking is already confirmed and paid." });
    }

    if (booking.status !== BOOKING_STATUS.HOLD && booking.status !== BOOKING_STATUS.PENDING) {
      return res.status(400).json({ error: `Cannot retry payment for booking with status '${booking.status}'.` });
    }

    if (booking.holdExpiresAt && booking.holdExpiresAt < new Date()) {
      await releaseBookingHold(booking, BOOKING_STATUS.EXPIRED);
      return res.status(410).json({ error: "Booking hold has expired. Please start a fresh reservation." });
    }

    const razorpayOrder = await createOrder({
      amountPaise: booking.pricing.totalAmountPaise,
      currency: "INR",
      receipt: booking.bookingReference,
      notes: {
        bookingReference: booking.bookingReference,
        retry: "true",
      },
    });

    booking.razorpayOrderId = razorpayOrder.id;
    booking.paymentStatus = PAYMENT_STATUS.PENDING;
    await booking.save();

    await Payment.create({
      booking: booking._id,
      bookingReference: booking.bookingReference,
      razorpayOrderId: razorpayOrder.id,
      amountPaise: booking.pricing.totalAmountPaise,
      currency: "INR",
      status: PAYMENT_STATUS.CREATED,
    });

    res.json({
      success: true,
      bookingReference: booking.bookingReference,
      orderId: razorpayOrder.id,
      amountPaise: booking.pricing.totalAmountPaise,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID,
      holdExpiresAt: booking.holdExpiresAt,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 2c. Handle Payment Failure / Abandoned Checkout from Frontend
 */
export async function paymentFailedController(req, res, next) {
  try {
    const parsed = paymentFailureSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.errors.map((e) => e.message).join(", ") });
    }

    const { bookingReference, orderId, reason, releaseHold } = parsed.data;
    const cleanRef = bookingReference.trim().toUpperCase();
    const booking = await Booking.findOne({ bookingReference: cleanRef });
    if (!booking) {
      return res.status(404).json({ error: "Booking not found." });
    }

    if (
      booking.status === BOOKING_STATUS.CONFIRMED ||
      booking.status === BOOKING_STATUS.CHECKED_IN ||
      booking.status === BOOKING_STATUS.COMPLETED
    ) {
      return res.json({ success: true, status: booking.status, note: "Already confirmed" });
    }

    if (orderId) {
      await Payment.updateOne(
        { razorpayOrderId: orderId, status: { $ne: PAYMENT_STATUS.CAPTURED } },
        {
          $set: {
            status: PAYMENT_STATUS.FAILED,
            errorDetails: { reason: reason || "Checkout dismissed or payment failed" },
          },
        }
      );
    }

    booking.paymentStatus = PAYMENT_STATUS.FAILED;
    if (releaseHold && booking.status === BOOKING_STATUS.HOLD) {
      await releaseBookingHold(booking, BOOKING_STATUS.CANCELLED);
    } else {
      await booking.save();
    }

    res.json({
      success: true,
      bookingReference: cleanRef,
      status: booking.status,
      paymentStatus: booking.paymentStatus,
    });
  } catch (err) {
    next(err);
  }
}

function isBookingAuthorized(booking, req) {
  if (req.user) return true;
  if (req.customer) {
    if (booking.customer && booking.customer.toString() === req.customer._id.toString()) {
      return true;
    }
    if (booking.guestEmail === req.customer.email.toLowerCase()) {
      return true;
    }
  }
  const verifyEmail = (req.query.email || req.body?.email || "").trim().toLowerCase();
  const verifyPhone = (req.query.phone || req.body?.phone || "").replace(/\D/g, "").slice(-10);
  if (verifyEmail && verifyEmail === booking.guestEmail.toLowerCase()) {
    return true;
  }
  if (verifyPhone && verifyPhone.length === 10 && booking.guestPhone.replace(/\D/g, "").slice(-10) === verifyPhone) {
    return true;
  }
  return false;
}

/**
 * 3. Retrieve Customer's Own Bookings (Authenticated)
 */
export async function getMyBookingsController(req, res, next) {
  try {
    const bookings = await Booking.find({
      $or: [{ customer: req.customer._id }, { guestEmail: req.customer.email.toLowerCase() }],
    })
      .populate("roomType", "name code images")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings: bookings.map((b) => ({
        bookingReference: b.bookingReference,
        guestName: b.guestName,
        guestEmail: b.guestEmail,
        guestPhone: b.guestPhone,
        roomName: b.roomType?.name || "Deluxe Room",
        roomQuantity: b.roomQuantity || 1,
        checkInDate: b.checkInDate,
        checkOutDate: b.checkOutDate,
        nights: b.nights,
        adults: b.adults,
        children: b.children,
        extraBeds: b.extraBeds || 0,
        status: b.status,
        paymentStatus: b.paymentStatus,
        pricing: b.pricing,
        createdAt: b.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 4. Retrieve Customer Booking by Reference (Privacy-protected)
 */
export async function getBookingDetails(req, res, next) {
  try {
    const { reference } = req.params;
    const booking = await Booking.findOne({
      bookingReference: reference.toUpperCase(),
    }).populate("roomType", "name code images");

    if (!booking) {
      return res.status(404).json({ error: "Booking reference not found." });
    }

    if (!isBookingAuthorized(booking, req)) {
      return res.status(403).json({
        error: "Access denied. Please log in or provide the matching guest email or phone number to view this booking.",
      });
    }

    const payment = await Payment.findOne({ booking: booking._id }).sort({ createdAt: -1 }).lean();

    res.json({
      success: true,
      booking: {
        bookingReference: booking.bookingReference,
        guestName: booking.guestName,
        guestEmail: booking.guestEmail,
        guestPhone: booking.guestPhone,
        guestCity: booking.guestCity || "",
        roomName: booking.roomType?.name || "Deluxe Room",
        roomQuantity: booking.roomQuantity || 1,
        checkInDate: booking.checkInDate,
        checkOutDate: booking.checkOutDate,
        nights: booking.nights,
        adults: booking.adults,
        children: booking.children,
        extraBeds: booking.extraBeds || 0,
        status: booking.status,
        paymentStatus: payment?.status || booking.paymentStatus || "pending",
        razorpayPaymentId: payment?.razorpayPaymentId || booking.razorpayPaymentId || null,
        pricing: booking.pricing,
        createdAt: booking.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * 5. Cancel Booking by Reference (Customer or Verified Guest)
 */
export async function cancelBookingController(req, res, next) {
  try {
    const reference = req.params.reference || req.body?.bookingReference || req.body?.reference;
    if (!reference) {
      return res.status(400).json({ error: "Booking reference is required." });
    }

    const { reason = "Cancelled by guest" } = req.body || {};

    const booking = await Booking.findOne({
      bookingReference: reference.toUpperCase(),
    });

    if (!booking) {
      return res.status(404).json({ error: "Booking reference not found." });
    }

    if (!isBookingAuthorized(booking, req)) {
      return res.status(403).json({
        error: "Access denied. Only the booking owner can cancel this reservation.",
      });
    }

    if (booking.status === BOOKING_STATUS.CANCELLED) {
      return res.json({ success: true, message: "Booking is already cancelled.", status: booking.status });
    }

    if (
      booking.status === BOOKING_STATUS.CHECKED_IN ||
      booking.status === BOOKING_STATUS.CHECKED_OUT ||
      booking.status === BOOKING_STATUS.COMPLETED
    ) {
      return res.status(400).json({ error: "Cannot cancel a booking that is already checked in or completed." });
    }

    const wasConfirmed = booking.status === BOOKING_STATUS.CONFIRMED;

    if (booking.status === BOOKING_STATUS.HOLD || booking.status === BOOKING_STATUS.PENDING) {
      await releaseBookingHold(booking, BOOKING_STATUS.CANCELLED);
    } else if (wasConfirmed) {
      await releaseConfirmedBookingInventory(booking);
      booking.status = BOOKING_STATUS.CANCELLED;
      booking.refundStatus = "pending";
    }

    booking.cancellationReason = String(reason).slice(0, 300);
    booking.cancelledAt = new Date();
    booking.cancelledBy = req.customer ? `customer:${req.customer.email}` : "guest";
    await booking.save();

    if (wasConfirmed) {
      sendBookingCancellation(booking, booking.cancellationReason).catch((err) => {
        console.error("[Cancellation Email Error]", err.message);
      });
    }

    res.json({
      success: true,
      message: "Booking cancelled and room inventory released.",
      bookingReference: booking.bookingReference,
      status: booking.status,
      refundStatus: booking.refundStatus,
    });
  } catch (err) {
    next(err);
  }
}
