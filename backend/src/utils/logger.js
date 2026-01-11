const winston = require("winston");
const DailyRotateFile = require("winston-daily-rotate-file");
const path = require("path");
const fs = require("fs");

// Ensure logs directory exists
const logsDir = path.join(__dirname, "../../logs");
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

/**
 * Custom log format with timestamp, level, and context
 */
const customFormat = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }

    if (stack) {
      log += `\n${stack}`;
    }

    return log;
  })
);

/**
 * JSON format for structured logging
 */
const jsonFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

/**
 * Console format with colors
 */
const consoleFormat = winston.format.combine(
  winston.format.colorize({ all: true }),
  winston.format.timestamp({ format: "HH:mm:ss" }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    const metaStr =
      Object.keys(meta).length > 0 ? ` ${JSON.stringify(meta)}` : "";
    return `[${timestamp}] ${level}: ${message}${metaStr}`;
  })
);

/**
 * Create the main logger
 */
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  defaultMeta: { service: "accessibility-api" },
  transports: [],
});

// Console transport (always enabled)
logger.add(
  new winston.transports.Console({
    format: process.env.NODE_ENV === "development" ? consoleFormat : jsonFormat,
  })
);

// File transports (production)
if (process.env.NODE_ENV === "production") {
  // Combined log
  logger.add(
    new DailyRotateFile({
      filename: path.join(logsDir, "combined-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "14d",
      format: jsonFormat,
    })
  );

  // Error log
  logger.add(
    new DailyRotateFile({
      filename: path.join(logsDir, "error-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "20m",
      maxFiles: "30d",
      level: "error",
      format: jsonFormat,
    })
  );

  // Access log
  logger.add(
    new DailyRotateFile({
      filename: path.join(logsDir, "access-%DATE%.log"),
      datePattern: "YYYY-MM-DD",
      maxSize: "50m",
      maxFiles: "7d",
      format: customFormat,
    })
  );
}

// Development file logging
if (process.env.NODE_ENV === "development") {
  logger.add(
    new winston.transports.File({
      filename: path.join(logsDir, "app.log"),
      format: customFormat,
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    })
  );
}

/**
 * Specialized loggers
 */
const auditLogger = logger.child({ context: "audit" });
const securityLogger = logger.child({ context: "security" });
const performanceLogger = logger.child({ context: "performance" });

/**
 * Log HTTP requests
 */
function logRequest(req, res, duration) {
  const logData = {
    method: req.method,
    url: req.originalUrl,
    status: res.statusCode,
    duration: `${duration}ms`,
    ip: req.ip || req.connection.remoteAddress,
    userAgent: req.get("User-Agent"),
    contentLength: res.get("Content-Length") || 0,
  };

  if (res.statusCode >= 500) {
    logger.error("Request error", logData);
  } else if (res.statusCode >= 400) {
    logger.warn("Request warning", logData);
  } else {
    logger.info("Request completed", logData);
  }
}

/**
 * Log audit events
 */
function logAudit(event, data) {
  auditLogger.info(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Log security events
 */
function logSecurity(event, data) {
  securityLogger.warn(event, {
    ...data,
    timestamp: new Date().toISOString(),
  });
}

/**
 * Log performance metrics
 */
function logPerformance(operation, duration, metadata = {}) {
  performanceLogger.info(operation, {
    duration: `${duration}ms`,
    ...metadata,
  });
}

/**
 * Express request logging middleware
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();

  // Log request start
  logger.debug(`${req.method} ${req.originalUrl}`, {
    ip: req.ip,
    userAgent: req.get("User-Agent"),
  });

  // Log response
  res.on("finish", () => {
    const duration = Date.now() - start;
    logRequest(req, res, duration);
  });

  next();
};

/**
 * Error logging helper
 */
function logError(error, context = {}) {
  const errorData = {
    name: error.name,
    message: error.message,
    stack: error.stack,
    ...context,
  };

  if (error.isOperational) {
    logger.warn("Operational error", errorData);
  } else {
    logger.error("System error", errorData);
  }
}

/**
 * Create Morgan stream for HTTP logging
 */
const morganStream = {
  write: (message) => {
    logger.http(message.trim());
  },
};

module.exports = {
  logger,
  auditLogger,
  securityLogger,
  performanceLogger,
  logRequest,
  logAudit,
  logSecurity,
  logPerformance,
  logError,
  requestLogger,
  morganStream,
};
