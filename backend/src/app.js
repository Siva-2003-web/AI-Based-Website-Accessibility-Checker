const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const hpp = require("hpp");

// Import routes
const auditRoutes = require("./routes/audit.routes");
const auditJobRoutes = require("./routes/auditJob.routes");
const reportRoutes = require("./routes/report.routes");
const sessionRoutes = require("./routes/session.routes");
const exportRoutes = require("./routes/export.routes");
const wcagRoutes = require("./routes/wcag.routes");
const comparisonRoutes = require("./routes/comparison.routes");
const historyRoutes = require("./routes/history.routes");

// Import middleware
const {
  errorHandler,
  notFoundHandler,
  sanitizeInput,
  securityHeaders,
  ssrfProtection,
  sanitizeRequest,
  validateAuditSubmission,
} = require("./middleware");

// Import logger
const { logger, morganStream, requestLogger } = require("./utils/logger");

const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set("trust proxy", 1);

// ==================== Security Middleware ====================

// Helmet security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:"],
        connectSrc: ["'self'"],
        fontSrc: ["'self'", "https:", "data:"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// Additional security headers
app.use(securityHeaders);

// Prevent HTTP Parameter Pollution
app.use(hpp());

// Response compression
app.use(
  compression({
    filter: (req, res) => {
      if (req.headers["x-no-compression"]) return false;
      return compression.filter(req, res);
    },
    level: 6,
    threshold: 1024,
  })
);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = (
        process.env.CORS_ORIGIN || "http://localhost:5173,http://localhost:3000"
      ).split(",");
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "x-no-compression",
      "x-request-id",
    ],
    exposedHeaders: [
      "X-Request-Id",
      "X-RateLimit-Limit",
      "X-RateLimit-Remaining",
    ],
  })
);

// ==================== Rate Limiting ====================

// General API limiter
const generalLimiter = rateLimit({
  windowMs: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX) || 200,
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => req.ip,
  skip: (req) => req.path === "/health",
});

// Strict limiter for audit submission
const auditLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: parseInt(process.env.AUDIT_RATE_LIMIT_MAX) || 20, // Increased default to 20
  message: {
    success: false,
    message: "Audit rate limit exceeded. Max 20 audits per minute.",
  },
  standardHeaders: true,
});

// Export limiter
const exportLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  message: { success: false, message: "Export rate limit exceeded." },
});

// Auth limiter (for future authentication)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: "Too many login attempts." },
});

// Apply general limiter
app.use("/api", generalLimiter);

// ==================== Body Parsing ====================

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Input sanitization
app.use(sanitizeInput);
app.use(sanitizeRequest({ escapeHtml: false }));

// ==================== Logging ====================

// Request ID middleware
app.use((req, res, next) => {
  req.id =
    req.headers["x-request-id"] ||
    `req-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  res.setHeader("X-Request-Id", req.id);
  next();
});

// Request logging
app.use(requestLogger);

// Morgan HTTP logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined", { stream: morganStream }));
}

// ==================== Health & Status ====================

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is healthy",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    version: process.env.npm_package_version || "1.0.0",
  });
});

app.get("/api", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Accessibility Audit API v1.0",
    documentation: "/api/docs",
    endpoints: {
      audit: {
        "POST /api/audit": "Submit new audit (URL or HTML file)",
        "GET /api/audit/:jobId/status": "Check audit progress",
        "GET /api/audit/:jobId/results": "Get audit results",
        "DELETE /api/audit/:jobId": "Cancel audit job",
      },
      audits: {
        "GET /api/audits": "Get all audits (paginated)",
        "GET /api/audits/stats": "Get audit statistics",
        "GET /api/audits/:auditId": "Get single audit",
        "DELETE /api/audits/:auditId": "Delete audit",
      },
      reports: {
        "GET /api/reports": "Get all reports",
        "POST /api/reports": "Create new report",
        "GET /api/reports/:reportId": "Get single report",
        "POST /api/reports/:reportId/share": "Generate share link",
      },
      exports: {
        "GET /api/export/audits/:auditId/export?format=pdf|json|csv|html":
          "Export report",
        "GET /api/export/audits/:auditId/scores": "Get score breakdown",
        "GET /api/export/audits/:auditId/summary": "Get executive summary",
      },
      wcag: {
        "GET /api/wcag": "Get all WCAG criteria",
        "GET /api/wcag/:criterion": "Get specific criterion",
        "GET /api/wcag/search?q=query": "Search criteria",
      },
      compare: {
        "GET /api/compare?reports=id1,id2": "Compare multiple audits",
        "GET /api/compare/:id1/:id2": "Compare two audits",
      },
      history: {
        "GET /api/history?url=https://example.com": "Get audit history for URL",
      },
    },
  });
});

// ==================== API Routes ====================

// Apply SSRF protection to audit routes
app.use("/api/audit", auditLimiter, ssrfProtection, auditJobRoutes);
app.use("/api/audits", auditRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/sessions", sessionRoutes);
app.use("/api/export", exportLimiter, exportRoutes);
app.use("/api/wcag", wcagRoutes);
app.use("/api/compare", comparisonRoutes);
app.use("/api/history", historyRoutes);

// ==================== Error Handling ====================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

// Log startup
logger.info("Express app initialized", {
  environment: process.env.NODE_ENV,
  corsOrigin: process.env.CORS_ORIGIN,
});

module.exports = app;
