const { body, query, param, validationResult } = require("express-validator");

/**
 * Request Validation Middleware
 * Provides validation rules and handlers for all API endpoints
 */

/**
 * Handle validation errors
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
        value: err.value,
      })),
    });
  }
  next();
};

/**
 * Audit submission validation
 */
const validateAuditSubmission = [
  body("url")
    .optional()
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Invalid URL format. Must include http:// or https://"),

  body("htmlContent")
    .optional()
    .isString()
    .isLength({ min: 50, max: 10000000 })
    .withMessage("HTML content must be between 50 and 10MB"),

  body("auditType")
    .optional()
    .isIn(["accessibility", "full", "quick"])
    .withMessage("Invalid audit type. Must be: accessibility, full, or quick"),

  body("options.waitForNetworkIdle")
    .optional()
    .isBoolean()
    .withMessage("waitForNetworkIdle must be a boolean"),

  body("options.timeout")
    .optional()
    .isInt({ min: 5000, max: 120000 })
    .withMessage("Timeout must be between 5000ms and 120000ms"),

  // Custom validation: either URL or HTML content required
  (req, res, next) => {
    if (!req.body.url && !req.body.htmlContent && !req.file) {
      return res.status(400).json({
        success: false,
        message: "Either url or htmlContent is required",
      });
    }
    next();
  },

  handleValidationErrors,
];

/**
 * Report generation validation
 */
const validateReportGeneration = [
  body("title")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage("Title must be between 1 and 200 characters"),

  body("description")
    .optional()
    .isString()
    .isLength({ max: 1000 })
    .withMessage("Description must be under 1000 characters"),

  body("type")
    .optional()
    .isIn(["single-audit", "multi-audit", "comparison", "trend"])
    .withMessage("Invalid report type"),

  body("format")
    .optional()
    .isIn(["pdf", "json", "csv", "html"])
    .withMessage("Invalid format. Must be: pdf, json, csv, or html"),

  body("audits")
    .optional()
    .isArray({ min: 1, max: 20 })
    .withMessage("Audits must be an array with 1-20 items"),

  handleValidationErrors,
];

/**
 * Export validation
 */
const validateExport = [
  query("format")
    .optional()
    .isIn(["pdf", "json", "csv", "html"])
    .withMessage("Invalid format. Must be: pdf, json, csv, or html"),

  handleValidationErrors,
];

/**
 * Pagination validation
 */
const validatePagination = [
  query("page")
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage("Page must be between 1 and 10000"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage("Limit must be between 1 and 100"),

  query("sortBy")
    .optional()
    .isString()
    .isIn(["createdAt", "score", "url", "status"])
    .withMessage("Invalid sort field"),

  query("sortOrder")
    .optional()
    .isIn(["asc", "desc"])
    .withMessage("Sort order must be asc or desc"),

  handleValidationErrors,
];

/**
 * Audit ID validation
 */
const validateAuditId = [
  param("auditId")
    .isString()
    .trim()
    .notEmpty()
    .withMessage("Audit ID is required"),

  handleValidationErrors,
];

/**
 * Job ID validation
 */
const validateJobId = [
  param("jobId").isString().trim().notEmpty().withMessage("Job ID is required"),

  handleValidationErrors,
];

/**
 * Comparison validation
 */
const validateComparison = [
  query("reports")
    .exists()
    .withMessage("Reports parameter is required")
    .custom((value) => {
      const ids = value.split(",").map((id) => id.trim());
      if (ids.length < 2) throw new Error("At least 2 audit IDs required");
      if (ids.length > 10) throw new Error("Maximum 10 audits for comparison");
      return true;
    }),

  handleValidationErrors,
];

/**
 * WCAG criterion validation
 */
const validateWcagCriterion = [
  param("criterion")
    .matches(/^\d+\.\d+\.\d+$/)
    .withMessage("Invalid WCAG criterion format. Use format like 1.1.1"),

  handleValidationErrors,
];

/**
 * WCAG level validation
 */
const validateWcagLevel = [
  param("level")
    .toUpperCase()
    .isIn(["A", "AA", "AAA"])
    .withMessage("Level must be A, AA, or AAA"),

  handleValidationErrors,
];

/**
 * WCAG principle validation
 */
const validateWcagPrinciple = [
  param("principle")
    .toLowerCase()
    .isIn(["perceivable", "operable", "understandable", "robust"])
    .withMessage(
      "Invalid principle. Must be: perceivable, operable, understandable, or robust"
    ),

  handleValidationErrors,
];

/**
 * Search validation
 */
const validateSearch = [
  query("q")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Search query must be between 2 and 100 characters"),

  handleValidationErrors,
];

/**
 * URL history validation
 */
const validateUrlHistory = [
  query("url")
    .isURL({ protocols: ["http", "https"], require_protocol: true })
    .withMessage("Valid URL is required"),

  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("Limit must be between 1 and 50"),

  handleValidationErrors,
];

/**
 * Session validation
 */
const validateSession = [
  body("name")
    .optional()
    .isString()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage("Session name must be between 1 and 100 characters"),

  body("description")
    .optional()
    .isString()
    .isLength({ max: 500 })
    .withMessage("Description must be under 500 characters"),

  handleValidationErrors,
];

/**
 * Sanitize input middleware
 */
const sanitizeInput = (req, res, next) => {
  // Recursively sanitize string values
  const sanitize = (obj) => {
    if (typeof obj === "string") {
      return obj
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
        .replace(/javascript:/gi, "")
        .replace(/on\w+=/gi, "");
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitize);
    }
    if (obj && typeof obj === "object") {
      const sanitized = {};
      for (const [key, value] of Object.entries(obj)) {
        sanitized[key] = sanitize(value);
      }
      return sanitized;
    }
    return obj;
  };

  if (req.body) req.body = sanitize(req.body);
  next();
};

module.exports = {
  handleValidationErrors,
  validateAuditSubmission,
  validateReportGeneration,
  validateExport,
  validatePagination,
  validateAuditId,
  validateJobId,
  validateComparison,
  validateWcagCriterion,
  validateWcagLevel,
  validateWcagPrinciple,
  validateSearch,
  validateUrlHistory,
  validateSession,
  sanitizeInput,
};
