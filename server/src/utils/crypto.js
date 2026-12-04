import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

function getAccessSecret() {
  const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "test") {
      return "test_only_jwt_access_secret_minimum_32_characters";
    }
    throw new Error("JWT_ACCESS_SECRET (or JWT_SECRET) environment variable is not configured.");
  }
  return secret;
}

function getRefreshSecret() {
  const secret = process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "test") {
      return "test_only_jwt_refresh_secret_minimum_32_characters";
    }
    throw new Error("JWT_REFRESH_SECRET environment variable is not configured.");
  }
  return secret;
}

export async function hashPassword(plainTextPassword) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainTextPassword, salt);
}

export async function comparePassword(plainTextPassword, hashedPassword) {
  if (!plainTextPassword || !hashedPassword) return false;
  return bcrypt.compare(plainTextPassword, hashedPassword);
}
export const verifyPassword = comparePassword;

export function generateToken(payload, expiresIn = process.env.JWT_EXPIRES_IN || "7d") {
  return jwt.sign(payload, getAccessSecret(), { expiresIn });
}
export const generateAccessToken = (payload) =>
  jwt.sign(payload, getAccessSecret(), { expiresIn: process.env.JWT_EXPIRES_IN || "1d" });
export const generateAuthToken = generateToken;

export function verifyToken(token) {
  try {
    return jwt.verify(token, getAccessSecret());
  } catch {
    return null;
  }
}
export const verifyAccessToken = verifyToken;
export const verifyAuthToken = verifyToken;

export function generateRefreshToken(payload) {
  return jwt.sign(payload, getRefreshSecret(), {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  });
}

export function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, getRefreshSecret());
  } catch {
    return null;
  }
}

export function hashToken(rawToken) {
  return crypto.createHash("sha256").update(String(rawToken)).digest("hex");
}

/**
 * Strict timing-safe Razorpay payment signature verification
 */
export function verifyRazorpayPaymentSignature({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const secret =
    process.env.RAZORPAY_KEY_SECRET ||
    (process.env.NODE_ENV === "test" ? "rzp_test_secret_placeholder" : "");

  if (!secret || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    return false;
  }

  try {
    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto.createHmac("sha256", secret).update(payload).digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const receivedBuf = Buffer.from(String(razorpaySignature), "utf8");

    if (expectedBuf.length !== receivedBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch (err) {
    console.error("[Crypto] Signature verification error:", err.message);
    return false;
  }
}

/**
 * Strict timing-safe Razorpay webhook signature verification
 */
export function verifyRazorpayWebhookSignature(payloadOrRawBody, maybeSignature) {
  const secret =
    process.env.RAZORPAY_WEBHOOK_SECRET ||
    (process.env.NODE_ENV === "test" ? "rzp_webhook_secret_placeholder" : "");

  let rawBody = payloadOrRawBody;
  let signature = maybeSignature;

  if (
    typeof payloadOrRawBody === "object" &&
    payloadOrRawBody !== null &&
    !Buffer.isBuffer(payloadOrRawBody) &&
    "rawBody" in payloadOrRawBody
  ) {
    rawBody = payloadOrRawBody.rawBody;
    signature = payloadOrRawBody.signature;
  }

  if (!secret || !rawBody || !signature) {
    return false;
  }

  try {
    const bodyStr = Buffer.isBuffer(rawBody)
      ? rawBody
      : typeof rawBody === "string"
      ? rawBody
      : JSON.stringify(rawBody);

    const expectedSignature = crypto.createHmac("sha256", secret).update(bodyStr).digest("hex");

    const expectedBuf = Buffer.from(expectedSignature, "utf8");
    const receivedBuf = Buffer.from(String(signature), "utf8");

    if (expectedBuf.length !== receivedBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch (err) {
    console.error("[Crypto] Webhook verification error:", err.message);
    return false;
  }
}

/**
 * Generate standardized Booking Reference: HMU-YYMM-XXXX
 */
export function generateBookingReference() {
  const now = new Date();
  const yearSuffix = String(now.getFullYear()).slice(-2);
  const monthStr = String(now.getMonth() + 1).padStart(2, "0");
  const randBytes = crypto.randomBytes(2).readUInt16BE(0);
  const randPart = String(1000 + (randBytes % 9000));
  return `HMU-${yearSuffix}${monthStr}-${randPart}`;
}
