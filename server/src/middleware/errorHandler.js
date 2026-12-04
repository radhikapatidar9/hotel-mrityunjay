export function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message || "An unexpected internal server error occurred.";
  let code = err.code || "INTERNAL_ERROR";

  // Handle Mongoose validation & duplicate key errors cleanly
  if (err.name === "ValidationError") {
    status = 400;
    code = "VALIDATION_ERROR";
    message = Object.values(err.errors || {})
      .map((e) => e.message)
      .join(", ") || "Validation failed.";
  } else if (err.name === "CastError") {
    status = 400;
    code = "INVALID_ID";
    message = `Invalid identifier format for ${err.path || "resource"}.`;
  } else if (err.code === 11000) {
    status = 409;
    code = "DUPLICATE_RESOURCE";
    const field = Object.keys(err.keyPattern || {})[0] || "record";
    message = `Duplicate value for ${field}.`;
  } else if (err.name === "MongoNetworkError" || err.name === "MongoServerSelectionError") {
    status = 503;
    code = "DATABASE_UNAVAILABLE";
    message = "Database service unavailable. Please try again later.";
  }

  if (process.env.NODE_ENV !== "test" && status >= 500) {
    console.error(`[Server Error] ${req.method} ${req.originalUrl}: ${message}`);
    if (process.env.NODE_ENV === "development" && err.stack) {
      console.error(err.stack);
    }
  }

  res.status(status).json({
    error: status >= 500 && process.env.NODE_ENV === "production"
      ? "An unexpected internal server error occurred."
      : message,
    code,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}
