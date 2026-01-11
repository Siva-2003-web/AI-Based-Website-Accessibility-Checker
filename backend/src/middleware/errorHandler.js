const { logger, logError } = require("../utils/logger");

/**
 * Custom Application Error
 */
class AppError extends Error {
  constructor(message, statusCode = 500, options = {}) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
    this.isOperational = options.isOperational !== false;
    this.code = options.code || null;
    this.context = options.context || {};

    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Specific error types
 */
class ValidationError extends AppError {
  constructor(message, errors = []) {
    super(message, 400, { code: "VALIDATION_ERROR" });
    this.errors = errors;
  }
}

class AuthenticationError extends AppError {
  constructor(message = "Authentication required") {
    super(message, 401, { code: "AUTH_ERROR" });
  }
}

class AuthorizationError extends AppError {
  constructor(message = "Access denied") {
    super(message, 403, { code: "FORBIDDEN" });
  }
}

class NotFoundError extends AppError {
  constructor(resource = "Resource") {
    super(`${resource} not found`, 404, { code: "NOT_FOUND" });
  }
}

class RateLimitError extends AppError {
  constructor(message = "Too many requests") {
    super(message, 429, { code: "RATE_LIMIT" });
  }
}

class ExternalServiceError extends AppError {
  constructor(service, message) {
    super(`${service} service error: ${message}`, 502, {
      code: "EXTERNAL_SERVICE_ERROR",
      context: { service },
    });
  }
}

/**
 * Error response builder
 */
function buildErrorResponse(err, req) {
  const response = {
    success: false,
    error: {
      message: err.message || "Internal Server Error",
      code: err.code || "INTERNAL_ERROR",
      status: err.statusCode || 500,
    },
    requestId: req.id || req.headers["x-request-id"],
    timestamp: new Date().toISOString(),
  };

  // Include validation errors if present
  if (err.errors && Array.isArray(err.errors)) {
    response.error.details = err.errors;
  }

  // Include stack trace in development
  if (process.env.NODE_ENV === "development") {
    response.error.stack = err.stack;
    response.error.context = err.context;
  }

  return response;
}

/**
 * Sentry error reporting
 */
let Sentry = null;

function initSentry() {
  if (process.env.SENTRY_DSN) {
    try {
      Sentry = require("@sentry/node");
      Sentry.init({
        dsn: process.env.SENTRY_DSN,
        environment: process.env.NODE_ENV || "development",
        tracesSampleRate: 0.1,
        beforeSend(event, hint) {
          // Don't send operational errors to Sentry
          const error = hint.originalException;
          if (error?.isOperational) {
            return null;
          }
          return event;
        },
      });
      logger.info("Sentry initialized successfully");
    } catch (error) {
      logger.warn("Sentry initialization failed:", error.message);
    }
  }
}

// Initialize Sentry on load
initSentry();

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
  // Ensure we have an error object
  if (!(err instanceof Error)) {
    err = new AppError(String(err));
  }

  // Set default status code
  err.statusCode = err.statusCode || 500;

  // Handle specific error types
  let processedError = err;

  // Mongoose validation error
  if (err.name === "ValidationError" && err.errors) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    processedError = new ValidationError("Validation failed", errors);
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "field";
    processedError = new ValidationError(`Duplicate value for ${field}`);
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === "CastError") {
    processedError = new ValidationError(`Invalid ${err.path}: ${err.value}`);
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    processedError = new AuthenticationError("Invalid token");
  }

  if (err.name === "TokenExpiredError") {
    processedError = new AuthenticationError("Token has expired");
  }

  // Puppeteer/browser errors
  if (err.name === "TimeoutError" || err.message?.includes("timeout")) {
    processedError = new AppError(
      "Request timed out. The page may be too slow to load.",
      408,
      {
        code: "TIMEOUT_ERROR",
      }
    );
  }

  // Network errors
  if (err.code === "ECONNREFUSED" || err.code === "ENOTFOUND") {
    processedError = new AppError("Failed to connect to the target URL", 502, {
      code: "CONNECTION_ERROR",
    });
  }

  // Log the error
  logError(processedError, {
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id,
  });

  // Report to Sentry for non-operational errors
  if (
    Sentry &&
    !processedError.isOperational &&
    processedError.statusCode >= 500
  ) {
    Sentry.withScope((scope) => {
      scope.setTag("url", req.originalUrl);
      scope.setTag("method", req.method);
      scope.setUser({ ip_address: req.ip });
      Sentry.captureException(err);
    });
  }

  // Build and send response
  const response = buildErrorResponse(processedError, req);
  res.status(processedError.statusCode).json(response);
};

/**
 * Async handler wrapper
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Not found handler
 */
const notFoundHandler = (req, res, next) => {
  const error = new NotFoundError(`Route ${req.originalUrl}`);
  next(error);
};

/**
 * Unhandled rejection handler
 */
function handleUnhandledRejection() {
  process.on("unhandledRejection", (reason, promise) => {
    logger.error("Unhandled Rejection:", {
      reason: reason?.message || reason,
      stack: reason?.stack,
    });

    if (Sentry) {
      Sentry.captureException(reason);
    }
  });
}

/**
 * Uncaught exception handler
 */
function handleUncaughtException() {
  process.on("uncaughtException", (error) => {
    logger.error("Uncaught Exception:", {
      message: error.message,
      stack: error.stack,
    });

    if (Sentry) {
      Sentry.captureException(error);
    }

    // Exit after logging (let process manager restart)
    process.exit(1);
  });
}

// Initialize handlers
handleUnhandledRejection();
handleUncaughtException();

module.exports = {
  errorHandler,
  asyncHandler,
  notFoundHandler,
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  RateLimitError,
  ExternalServiceError,
};
