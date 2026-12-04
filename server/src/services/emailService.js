import { Resend } from "resend";
import EmailLog from "../models/EmailLog.js";
import { HOTEL_DETAILS } from "../config/constants.js";
import { formatINR } from "../utils/helpers.js";

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey || apiKey.includes("placeholder") || apiKey.includes("YourResendApiKey")) {
    return null;
  }
  return new Resend(apiKey);
}

export function isEmailConfigured() {
  return Boolean(getResendClient());
}

function getFromEmail() {
  return (
    process.env.RESEND_FROM_EMAIL?.trim() ||
    `Hotel Mahamrityunjay <${HOTEL_DETAILS.email}>`
  );
}

function getOwnerEmail() {
  return (
    process.env.HOTEL_OWNER_EMAIL?.trim() ||
    process.env.HOTEL_NOTIFICATION_EMAIL?.trim() ||
    HOTEL_DETAILS.ownerEmail
  );
}

/**
 * Sends a single email via Resend and persists the delivery attempt in EmailLog.
 * Never marks an email as sent unless Resend returns a valid message ID without error.
 */
async function sendAndLogEmail({
  bookingReference = null,
  recipient,
  subject,
  type,
  html,
}) {
  const from = getFromEmail();
  const resend = getResendClient();

  if (!resend) {
    const errorMessage = "Resend email provider is not configured (RESEND_API_KEY missing or invalid).";
    try {
      await EmailLog.create({
        bookingReference,
        recipient,
        subject,
        type,
        provider: "resend",
        htmlContent: html,
        status: "failed",
        errorMessage,
        attempts: 1,
        lastAttemptAt: new Date(),
      });
    } catch {}
    return { success: false, error: errorMessage };
  }

  try {
    const response = await resend.emails.send({
      from,
      to: recipient,
      subject,
      html,
    });

    if (response?.error || !response?.data?.id) {
      const errMsg = response?.error?.message || "Resend did not return a delivery message ID.";
      const log = await EmailLog.create({
        bookingReference,
        recipient,
        subject,
        type,
        provider: "resend",
        providerResponse: response?.error || response,
        htmlContent: html,
        status: "failed",
        errorMessage: errMsg,
        attempts: 1,
        lastAttemptAt: new Date(),
      });
      return { success: false, error: errMsg, logId: log._id };
    }

    const log = await EmailLog.create({
      bookingReference,
      recipient,
      subject,
      type,
      provider: "resend",
      providerMessageId: response.data.id,
      providerResponse: response.data,
      htmlContent: html,
      status: "sent",
      attempts: 1,
      lastAttemptAt: new Date(),
    });

    return { success: true, id: response.data.id, logId: log._id };
  } catch (err) {
    console.error(`[Resend Error] (${type} -> ${recipient}):`, err.message);
    try {
      await EmailLog.create({
        bookingReference,
        recipient,
        subject,
        type,
        provider: "resend",
        htmlContent: html,
        status: "failed",
        errorMessage: err.message,
        attempts: 1,
        lastAttemptAt: new Date(),
      });
    } catch {}
    return { success: false, error: err.message };
  }
}

function buildEmailLayout({ title, badgeBg, badgeBorder, badgeTitleColor, badgeTitle, badgeSubtitle, bodyHtml }) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7f6f2; margin: 0; padding: 24px; color: #1c1917;">
  <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; overflow: hidden; border: 1px solid #e7e5e4;">
    <div style="background-color: #2b1d0c; padding: 28px 24px; text-align: center;">
      <h1 style="color: #b8873b; margin: 0; font-size: 24px; letter-spacing: 2px;">HOTEL MAHAMRITYUNJAY</h1>
      <p style="color: #d6d3d1; margin: 6px 0 0; font-size: 13px; letter-spacing: 1px;">MAHESH VIHAR, NEAR MAHAMRITYUNJAY DWAR, UJJAIN</p>
    </div>
    <div style="padding: 28px 24px;">
      <div style="background-color: ${badgeBg}; border: 1px solid ${badgeBorder}; border-radius: 6px; padding: 14px 16px; margin-bottom: 24px;">
        <h2 style="color: ${badgeTitleColor}; margin: 0 0 4px; font-size: 18px;">${badgeTitle}</h2>
        <p style="color: #44403c; margin: 0; font-size: 14px;">${badgeSubtitle}</p>
      </div>
      ${bodyHtml}
      <div style="background-color: #fafaf9; border: 1px solid #e7e5e4; border-radius: 6px; padding: 16px; font-size: 13px; color: #57534e; margin-top: 24px;">
        <h4 style="margin: 0 0 8px; color: #1c1917; font-size: 14px;">Hotel Location &amp; 24/7 Reception</h4>
        <p style="margin: 0 0 4px;"><strong>Address:</strong> ${HOTEL_DETAILS.address}</p>
        <p style="margin: 0 0 4px;"><strong>Phone:</strong> ${HOTEL_DETAILS.phone} / ${HOTEL_DETAILS.alternatePhone}</p>
        <p style="margin: 0 0 4px;"><strong>Email:</strong> ${HOTEL_DETAILS.email}</p>
        <p style="margin: 8px 0 0;"><a href="${HOTEL_DETAILS.mapLink}" style="color: #b8873b; text-decoration: underline;">Open Google Maps Directions</a></p>
      </div>
      <p style="font-size: 12px; color: #a8a29e; text-align: center; margin: 20px 0 0;">
        Hotel Mahamrityunjay, Ujjain · Official Website Transactional Receipt
      </p>
    </div>
  </div>
</body>
</html>`;
}

/**
 * 1. Booking Confirmation & Admin New Booking Notification
 */
export async function sendBookingConfirmation(booking, payment = null) {
  const roomName = booking.roomType?.name || "Deluxe Room";
  const totalInr = formatINR(booking.pricing.totalAmountPaise);
  const baseInr = formatINR(booking.pricing.baseAmountPaise);
  const extraBedInr = formatINR(booking.pricing.extraBedAmountPaise || 0);
  const discountInr = formatINR(booking.pricing.discountPaise || 0);
  const gstInr = formatINR(booking.pricing.gstPaise);
  const paidInr = formatINR(booking.pricing.advancePaidPaise || booking.pricing.totalAmountPaise);
  const remainingInr = formatINR(booking.pricing.remainingAmountPaise || 0);
  const gstPercent = Math.round((booking.pricing.gstRate || HOTEL_DETAILS.defaultGstRate || 0.05) * 100);
  const paymentRefText = payment?.razorpayPaymentId || booking.razorpayPaymentId || "Verified";

  const bodyHtml = `
    <div style="background-color: #fcfbf9; border: 1px solid #e7e5e4; border-radius: 6px; padding: 16px; margin-bottom: 24px;">
      <p style="margin: 0 0 4px; font-size: 12px; color: #78716c; text-transform: uppercase;">Booking Reference</p>
      <p style="margin: 0; font-size: 20px; font-weight: bold; color: #b8873b;">${booking.bookingReference}</p>
      <p style="margin: 6px 0 0; font-size: 12px; color: #166534; font-weight: 600;">Payment Verified · Ref: ${paymentRefText}</p>
    </div>
    <h3 style="border-bottom: 2px solid #b8873b; padding-bottom: 6px; margin-top: 0; font-size: 16px;">Stay Details</h3>
    <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px;">
      <tr><td style="padding: 8px 0; color: #78716c;">Room Category:</td><td style="padding: 8px 0; font-weight: 600; text-align: right;">${roomName} (${booking.roomQuantity || 1} Room${(booking.roomQuantity || 1) > 1 ? "s" : ""})</td></tr>
      <tr><td style="padding: 8px 0; color: #78716c;">Check-in:</td><td style="padding: 8px 0; font-weight: 600; text-align: right;">${booking.checkInDate} (${HOTEL_DETAILS.checkIn})</td></tr>
      <tr><td style="padding: 8px 0; color: #78716c;">Check-out:</td><td style="padding: 8px 0; font-weight: 600; text-align: right;">${booking.checkOutDate} (${HOTEL_DETAILS.checkOut})</td></tr>
      <tr><td style="padding: 8px 0; color: #78716c;">Duration:</td><td style="padding: 8px 0; font-weight: 600; text-align: right;">${booking.nights} Night${booking.nights > 1 ? "s" : ""}</td></tr>
      <tr><td style="padding: 8px 0; color: #78716c;">Guests:</td><td style="padding: 8px 0; font-weight: 600; text-align: right;">${booking.adults} Adults${booking.children ? `, ${booking.children} Children` : ""}${booking.extraBeds ? ` (+${booking.extraBeds} Extra Bed)` : ""}</td></tr>
    </table>
    <h3 style="border-bottom: 2px solid #b8873b; padding-bottom: 6px; margin-top: 0; font-size: 16px;">Payment &amp; Tax Summary</h3>
    <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
      <tr><td style="padding: 8px 0; color: #78716c;">Room Tariff:</td><td style="padding: 8px 0; text-align: right;">${baseInr}</td></tr>
      ${booking.pricing.extraBedAmountPaise ? `<tr><td style="padding: 8px 0; color: #78716c;">Extra Bed Charges:</td><td style="padding: 8px 0; text-align: right;">${extraBedInr}</td></tr>` : ""}
      ${booking.pricing.discountPaise ? `<tr><td style="padding: 8px 0; color: #16a34a;">Promo Discount (${booking.pricing.couponCode || "Coupon"}):</td><td style="padding: 8px 0; text-align: right; color: #16a34a;">-${discountInr}</td></tr>` : ""}
      <tr><td style="padding: 8px 0; color: #78716c;">GST (${gstPercent}%):</td><td style="padding: 8px 0; text-align: right;">${gstInr}</td></tr>
      <tr style="border-top: 2px solid #e7e5e4;"><td style="padding: 10px 0; font-weight: bold;">Total Amount:</td><td style="padding: 10px 0; font-weight: bold; color: #b8873b; text-align: right;">${totalInr}</td></tr>
      <tr><td style="padding: 6px 0; color: #166534;">Amount Paid:</td><td style="padding: 6px 0; text-align: right; color: #166534; font-weight: 600;">${paidInr}</td></tr>
      <tr><td style="padding: 6px 0; color: #78716c;">Remaining Balance:</td><td style="padding: 6px 0; text-align: right;">${remainingInr}</td></tr>
    </table>
  `;

  const html = buildEmailLayout({
    title: `Booking Confirmation - ${booking.bookingReference}`,
    badgeBg: "#f0fdf4",
    badgeBorder: "#bbf7d0",
    badgeTitleColor: "#166534",
    badgeTitle: "Reservation Confirmed!",
    badgeSubtitle: `Jai Shri Mahakal, ${booking.guestName}. Your stay at Hotel Mahamrityunjay is confirmed.`,
    bodyHtml,
  });

  const guestRes = await sendAndLogEmail({
    bookingReference: booking.bookingReference,
    recipient: booking.guestEmail,
    subject: `Booking Confirmed: ${booking.bookingReference} — Hotel Mahamrityunjay, Ujjain`,
    type: "booking_confirmation",
    html,
  });

  const ownerEmail = getOwnerEmail();
  if (ownerEmail && ownerEmail.toLowerCase() !== booking.guestEmail.toLowerCase()) {
    const adminHtml = buildEmailLayout({
      title: `New Booking Alert - ${booking.bookingReference}`,
      badgeBg: "#fffbeb",
      badgeBorder: "#fde68a",
      badgeTitleColor: "#92400e",
      badgeTitle: "New Confirmed Booking Received",
      badgeSubtitle: `Reference ${booking.bookingReference} has been paid and confirmed online.`,
      bodyHtml: `
        <p style="font-size: 14px; margin: 0 0 8px;"><strong>Guest:</strong> ${booking.guestName} (${booking.guestPhone} · ${booking.guestEmail})</p>
        <p style="font-size: 14px; margin: 0 0 8px;"><strong>Dates:</strong> ${booking.checkInDate} to ${booking.checkOutDate} (${booking.nights} nights)</p>
        <p style="font-size: 14px; margin: 0 0 8px;"><strong>Rooms:</strong> ${roomName} × ${booking.roomQuantity || 1}</p>
        <p style="font-size: 14px; margin: 0;"><strong>Paid Amount:</strong> ${totalInr} (Txn: ${paymentRefText})</p>
      `,
    });

    await sendAndLogEmail({
      bookingReference: booking.bookingReference,
      recipient: ownerEmail,
      subject: `New Confirmed Booking: ${booking.bookingReference} (${booking.guestName})`,
      type: "admin_alert",
      html: adminHtml,
    });
  }

  return guestRes;
}

/**
 * 2. Payment Confirmation Receipt
 */
export async function sendPaymentConfirmation(booking, payment) {
  const paidInr = formatINR(payment?.amountPaise || booking.pricing.totalAmountPaise);
  const html = buildEmailLayout({
    title: `Payment Receipt - ${booking.bookingReference}`,
    badgeBg: "#f0fdf4",
    badgeBorder: "#bbf7d0",
    badgeTitleColor: "#166534",
    badgeTitle: "Payment Received",
    badgeSubtitle: `We have verified your payment of ${paidInr} for reservation ${booking.bookingReference}.`,
    bodyHtml: `
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Booking Reference:</strong> ${booking.bookingReference}</p>
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Payment ID:</strong> ${payment?.razorpayPaymentId || "Verified"}</p>
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Order ID:</strong> ${payment?.razorpayOrderId || booking.razorpayOrderId || "—"}</p>
      <p style="font-size: 14px; margin: 0;"><strong>Amount Paid:</strong> ${paidInr}</p>
    `,
  });

  return sendAndLogEmail({
    bookingReference: booking.bookingReference,
    recipient: booking.guestEmail,
    subject: `Payment Receipt: ${booking.bookingReference} — ${paidInr}`,
    type: "payment_confirmation",
    html,
  });
}

/**
 * 3. Booking Cancellation Notification
 */
export async function sendBookingCancellation(booking, reason = "Cancelled") {
  const html = buildEmailLayout({
    title: `Booking Cancelled - ${booking.bookingReference}`,
    badgeBg: "#fef2f2",
    badgeBorder: "#fecaca",
    badgeTitleColor: "#991b1b",
    badgeTitle: "Reservation Cancelled",
    badgeSubtitle: `Your reservation ${booking.bookingReference} has been cancelled.`,
    bodyHtml: `
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Guest:</strong> ${booking.guestName}</p>
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Dates:</strong> ${booking.checkInDate} to ${booking.checkOutDate}</p>
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Reason:</strong> ${reason}</p>
      <p style="font-size: 14px; margin: 0;">If you paid online, eligible refunds are processed to the original payment method as per hotel cancellation policy.</p>
    `,
  });

  const res = await sendAndLogEmail({
    bookingReference: booking.bookingReference,
    recipient: booking.guestEmail,
    subject: `Booking Cancelled: ${booking.bookingReference} — Hotel Mahamrityunjay`,
    type: "cancellation",
    html,
  });

  const ownerEmail = getOwnerEmail();
  if (ownerEmail && ownerEmail.toLowerCase() !== booking.guestEmail.toLowerCase()) {
    await sendAndLogEmail({
      bookingReference: booking.bookingReference,
      recipient: ownerEmail,
      subject: `Cancellation Alert: ${booking.bookingReference} (${booking.guestName})`,
      type: "admin_alert",
      html,
    });
  }

  return res;
}

/**
 * 4. Customer Enquiry Notification to Hotel Owner/Admin
 */
export async function sendEnquiryNotification(enquiry) {
  const ownerEmail = getOwnerEmail();
  if (!ownerEmail) return { success: false, error: "HOTEL_OWNER_EMAIL is not configured." };

  const html = buildEmailLayout({
    title: `New Guest Enquiry - ${enquiry.name}`,
    badgeBg: "#fffbeb",
    badgeBorder: "#fde68a",
    badgeTitleColor: "#92400e",
    badgeTitle: "New Website Guest Enquiry",
    badgeSubtitle: `A visitor submitted an enquiry through the Contact page.`,
    bodyHtml: `
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Name:</strong> ${enquiry.name}</p>
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Phone:</strong> ${enquiry.phone}</p>
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Email:</strong> ${enquiry.email || "Not provided"}</p>
      <p style="font-size: 14px; margin: 0 0 8px;"><strong>Subject:</strong> ${enquiry.subject}</p>
      <p style="font-size: 14px; margin: 0;"><strong>Message:</strong><br/>${enquiry.message}</p>
    `,
  });

  return sendAndLogEmail({
    recipient: ownerEmail,
    subject: `New Guest Enquiry: ${enquiry.subject} — ${enquiry.name}`,
    type: "enquiry",
    html,
  });
}

/**
 * 5. Retry a failed email from the outbox
 */
export async function retryEmail(logId) {
  const log = await EmailLog.findById(logId);
  if (!log) {
    const err = new Error("Email log record not found.");
    err.status = 404;
    throw err;
  }

  log.attempts += 1;
  log.lastAttemptAt = new Date();

  const resend = getResendClient();
  if (!resend) {
    log.status = "failed";
    log.errorMessage = "Resend email provider is not configured (RESEND_API_KEY missing or invalid).";
    await log.save();
    return log;
  }

  const html =
    log.htmlContent ||
    `<p>Notification for reservation <strong>${log.bookingReference || "Hotel Mahamrityunjay"}</strong>.</p>`;

  try {
    const response = await resend.emails.send({
      from: getFromEmail(),
      to: log.recipient,
      subject: log.subject,
      html,
    });

    if (response?.error || !response?.data?.id) {
      log.status = "failed";
      log.providerResponse = response?.error || response;
      log.errorMessage = response?.error?.message || "Resend did not confirm delivery.";
    } else {
      log.status = "sent";
      log.providerMessageId = response.data.id;
      log.providerResponse = response.data;
      log.errorMessage = null;
    }
  } catch (err) {
    log.status = "failed";
    log.errorMessage = err.message;
  }

  await log.save();
  return log;
}
