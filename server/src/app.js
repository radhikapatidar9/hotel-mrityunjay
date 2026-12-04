import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import availabilityRoutes from "./routes/availabilityRoutes.js";
import pricingRoutes from "./routes/pricingRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import enquiryRoutes from "./routes/enquiryRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import customerAuthRoutes from "./routes/customerAuthRoutes.js";
import roomRoutes from "./routes/roomRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

import { globalLimiter } from "./middleware/rateLimiter.js";
import { errorHandler } from "./middleware/errorHandler.js";
import {
  sanitizeNoSqlInput,
  createCsrfGuard,
  requireDatabase,
  requestLogger,
} from "./middleware/security.js";
import { isDbConnected } from "./config/db.js";

const app = express();

// Trust reverse proxy in production (Nginx, Render, Railway, etc.) for accurate rate-limiting & secure cookies
app.set("trust proxy", 1);

// 1. Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

// 2. CORS Configuration (Strict Origin Allowlist)
const allowedOrigins = [
  process.env.CORS_ORIGINS,
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
]
  .filter(Boolean)
  .join(",")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

if (process.env.NODE_ENV !== "production") {
  ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:5000"].forEach((devOrigin) => {
    if (!allowedOrigins.includes(devOrigin)) allowedOrigins.push(devOrigin);
  });
}

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "x-razorpay-signature",
      "x-razorpay-event-id",
    ],
  })
);

// 3. Body Parsers with Raw Body Buffer preservation for Razorpay Webhook HMAC verification
app.use(
  express.json({
    limit: "1mb",
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// 4. Request Logging, NoSQL Injection Sanitization & CSRF Guard
app.use(requestLogger);
app.use(sanitizeNoSqlInput);
app.use("/api", createCsrfGuard(allowedOrigins));

// 5. Global Rate Limiting & Database Readiness Check
app.use("/api", globalLimiter);

// 6. Health Check & Diagnostic Endpoint
app.get("/api/health", (req, res) => {
  const dbReady = isDbConnected();
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? "healthy" : "degraded",
    database: dbReady ? "connected" : "disconnected",
    service: "Hotel Mahamrityunjay REST API",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", requireDatabase);

// 7. API Route Mounting
app.use("/api/auth", customerAuthRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/availability", availabilityRoutes);
app.use("/api/pricing", pricingRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/api/admin/auth", authRoutes);
app.use("/api/admin", adminRoutes);

// 8. 404 Handler for undefined API routes
app.use("/api/*", (req, res) => {
  res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.originalUrl}` });
});

// 9. Global Centralized Error Handler
app.use(errorHandler);

export default app;
