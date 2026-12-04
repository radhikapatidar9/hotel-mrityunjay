import mongoose from "mongoose";
import { BOOKING_STATUS, PAYMENT_STATUS } from "../config/constants.js";

const bookingSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      index: true,
    },
    guestName: {
      type: String,
      required: [true, "Guest name is required"],
      trim: true,
    },
    guestPhone: {
      type: String,
      required: [true, "Guest phone number is required"],
      trim: true,
      index: true,
    },
    guestEmail: {
      type: String,
      required: [true, "Guest email address is required"],
      lowercase: true,
      trim: true,
      index: true,
    },
    guestCity: {
      type: String,
      trim: true,
    },
    roomType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RoomType",
      required: true,
    },
    roomTypeCode: {
      type: String,
      default: "DELUXE",
      uppercase: true,
    },
    roomQuantity: {
      type: Number,
      default: 1,
      min: 1,
    },
    checkInDate: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    checkOutDate: {
      type: String, // YYYY-MM-DD
      required: true,
      index: true,
    },
    nights: {
      type: Number,
      required: true,
      min: 1,
    },
    adults: {
      type: Number,
      default: 2,
      min: 1,
    },
    children: {
      type: Number,
      default: 0,
      min: 0,
    },
    extraBeds: {
      type: Number,
      default: 0,
      min: 0,
    },
    eta: {
      type: String,
      trim: true,
    },
    gstNumber: {
      type: String,
      trim: true,
      uppercase: true,
    },
    specialRequests: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: Object.values(BOOKING_STATUS),
      default: BOOKING_STATUS.HOLD,
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
      index: true,
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      index: true,
    },
    paymentVerified: {
      type: Boolean,
      default: false,
    },
    paymentVerifiedAt: {
      type: Date,
    },
    holdExpiresAt: {
      type: Date,
      index: true,
    },
    pricing: {
      roomQuantity: { type: Number, default: 1 },
      pricePerRoomPerNightPaise: { type: Number, default: 350000 },
      baseAmountPaise: { type: Number, required: true },
      weekendSurchargePaise: { type: Number, default: 0 },
      extraBedAmountPaise: { type: Number, default: 0 },
      extraBedPerNight: { type: Boolean, default: true },
      discountPaise: { type: Number, default: 0 },
      couponCode: { type: String, trim: true, uppercase: true },
      gstRate: { type: Number, default: 0.05 },
      gstPaise: { type: Number, required: true },
      totalAmountPaise: { type: Number, required: true },
      advancePaidPaise: { type: Number, default: 0 },
      remainingAmountPaise: { type: Number, default: 0 },
      nightlyBreakdown: [
        {
          date: { type: String, required: true },
          ratePaise: { type: Number, required: true },
        },
      ],
    },
    cancellationReason: {
      type: String,
      trim: true,
    },
    cancelledAt: {
      type: Date,
    },
    cancelledBy: {
      type: String,
      trim: true,
    },
    refundStatus: {
      type: String,
      enum: ["none", "pending", "processed", "not_applicable"],
      default: "none",
    },
    source: {
      type: String,
      enum: ["Website", "Walk-in", "Phone", "OTA"],
      default: "Website",
    },
  },
  {
    timestamps: true,
  }
);

bookingSchema.index({ roomType: 1, checkInDate: 1, checkOutDate: 1, status: 1 });
bookingSchema.index({ guestEmail: 1, createdAt: -1 });

const Booking = mongoose.models.Booking || mongoose.model("Booking", bookingSchema);
export default Booking;
