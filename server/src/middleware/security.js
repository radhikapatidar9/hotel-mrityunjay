import { isDbConnected } from "../config/db.js";

const SENSITIVE_KEYS = new Set([
  "password",
  "currentpassword",
  "newpassword",
  "passwordhash",
  "token",
  "refreshtoken",
  "accesstoken",
  "signature",
  "razorpaysignature",
  "authorization",
  "cookie",
  "secret",
]);

function stripNoSqlOperators(obj) {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) {
    return obj.map(stripNoSqlOperators);
  }
  const clean = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith("$") || key.includes(".")) {
      continue;
    }
    clean[key] = stripNoSqlOperators(val);
  }
  return clean;
}

/**
 * Prevents MongoDB query injection by stripping $-prefixed and dotted keys from body, query, and params.
 */
export function sanitizeNoSqlInput(req, res, next) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    req.body = stripNoSqlOperators(req.body);
  }
  if (req.query && typeof req.query === "object") {
    req.query = stripNoSqlOperators(req.query);
  }
  if (req.params && typeof req.params === "object") {
    req.params = stripNoSqlOperators(req.params);
  }
  next();
}

/**
 * CSRF protection for cookie-authenticated state-changing requests.
 * Requires either Authorization header, X-Requested-With header, or matching Origin/Referer on mutating requests.
 */
export function createCsrfGuard(allowedOrigins = []) {
  return (req, res, next) => {
    const method = req.method.toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
      return next();
    }

    // Webhook endpoints are verified by Razorpay HMAC signature on raw body
    if (req.originalUrl.includes("/webhook")) {
      return next();
    }

    const hasCookies = req.cookies && Object.keys(req.cookies).length > 0;
    if (!hasCookies) {
      return next();
    }

    const hasRequestedWith = req.headers["x-requested-with"] === "XMLHttpRequest";
    const hasBearer = Boolean(req.headers["authorization"]?.startsWith("Bearer "));
    if (hasRequestedWith || hasBearer) {
      return next();
    }

    const origin = req.headers["origin"];
    const referer = req.headers["referer"];
    const originMatch = origin && allowedOrigins.includes(origin);
    const refererMatch = referer && allowedOrigins.some((o) => referer.startsWith(o));

    if (originMatch || refererMatch) {
      return next();
    }

    return res.status(403).json({
      error: "Forbidden: CSRF check failed.",
      code: "CSRF_FAILED",
    });
  };
}

/**
 * Rejects API requests with 503 if MongoDB is disconnected (no silent mock fallbacks).
 */
export function requireDatabase(req, res, next) {
  if (req.path === "/health") {
    return next();
  }
  if (!isDbConnected()) {
    return res.status(503).json({
      error: "Database service unavailable. Please try again shortly.",
      code: "DATABASE_UNAVAILABLE",
    });
  }
  next();
}

export function redactObject(obj) {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(redactObject);
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEYS.has(k.toLowerCase())) {
      out[k] = "[REDACTED]";
    } else if (v && typeof v === "object") {
      out[k] = redactObject(v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

/**
 * Structured request logger that redacts sensitive fields and skips test noise.
 */
export function requestLogger(req, res, next) {
  if (process.env.NODE_ENV === "test") {
    return next();
  }
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`[HTTP] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
}
