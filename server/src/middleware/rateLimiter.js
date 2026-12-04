import rateLimit from "express-rate-limit";

// Global limiter: 150 requests per 15 minutes
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests from this IP, please try again after 15 minutes.",
  },
  skip: (req) => process.env.NODE_ENV === "test",
});

// Strict limiter for authentication & booking order creation: 25 requests per 15 minutes
export const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many attempts from this IP, please try again after 15 minutes.",
  },
  skip: (req) => process.env.NODE_ENV === "test",
});

export const bookingLimiter = strictLimiter;
export const authLimiter = strictLimiter;
