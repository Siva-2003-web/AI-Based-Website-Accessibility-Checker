const {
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
} = require("./errorHandler");

const notFound = require("./notFound");
const requestLogger = require("./requestLogger");

const {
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
} = require("./validation");

const {
  validateUrlSecurity,
  ssrfProtection,
  sanitizeUrl,
  validateFileUpload,
  securityHeaders,
  sanitize,
  deepSanitize,
  sanitizeRequest,
} = require("./security");

module.exports = {
  // Error handling
  errorHandler,
  asyncHandler,
  notFoundHandler,
  notFound,

  // Error classes
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  RateLimitError,
  ExternalServiceError,

  // Request logging
  requestLogger,

  // Validation middleware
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

  // Security middleware
  validateUrlSecurity,
  ssrfProtection,
  sanitizeUrl,
  validateFileUpload,
  securityHeaders,
  sanitize,
  deepSanitize,
  sanitizeRequest,
};
