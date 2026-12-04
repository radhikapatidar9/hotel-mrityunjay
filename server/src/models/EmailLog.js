import mongoose from "mongoose";

const emailLogSchema = new mongoose.Schema(
  {
    bookingReference: {
      type: String,
      trim: true,
      index: true,
    },
    recipient: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    subject: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["booking_confirmation", "payment_confirmation", "cancellation", "admin_alert", "enquiry"],
      default: "booking_confirmation",
    },
    provider: {
      type: String,
      default: "resend",
    },
    providerMessageId: {
      type: String,
      trim: true,
    },
    providerResponse: {
      type: mongoose.Schema.Types.Mixed,
    },
    htmlContent: {
      type: String,
    },
    status: {
      type: String,
      enum: ["queued", "sent", "failed"],
      default: "queued",
      index: true,
    },
    errorMessage: {
      type: String,
    },
    attempts: {
      type: Number,
      default: 1,
    },
    lastAttemptAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

emailLogSchema.index({ status: 1, attempts: 1 });

const EmailLog = mongoose.models.EmailLog || mongoose.model("EmailLog", emailLogSchema);
export default EmailLog;
