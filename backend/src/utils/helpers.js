/**
 * Generate a unique ID with prefix
 * @param {string} prefix - Prefix for the ID
 * @returns {string} - Unique ID
 */
const generateId = (prefix = "id") => {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

/**
 * Parse pagination parameters
 * @param {object} query - Query object with page and limit
 * @param {number} defaultLimit - Default limit if not provided
 * @param {number} maxLimit - Maximum allowed limit
 * @returns {object} - Parsed pagination object
 */
const parsePagination = (query, defaultLimit = 10, maxLimit = 100) => {
  let { page = 1, limit = defaultLimit } = query;

  page = Math.max(1, parseInt(page));
  limit = Math.min(maxLimit, Math.max(1, parseInt(limit)));

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
};

/**
 * Create pagination response object
 * @param {number} page - Current page
 * @param {number} limit - Items per page
 * @param {number} total - Total items
 * @returns {object} - Pagination metadata
 */
const createPaginationResponse = (page, limit, total) => {
  const pages = Math.ceil(total / limit);

  return {
    page,
    limit,
    total,
    pages,
    hasNext: page < pages,
    hasPrev: page > 1,
  };
};

/**
 * Sleep for specified milliseconds
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise} - Resolves after specified time
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Sanitize object by removing undefined/null values
 * @param {object} obj - Object to sanitize
 * @returns {object} - Sanitized object
 */
const sanitizeObject = (obj) => {
  return Object.fromEntries(
    Object.entries(obj).filter(
      ([_, value]) => value !== undefined && value !== null
    )
  );
};

/**
 * Format date to ISO string
 * @param {Date} date - Date to format
 * @returns {string} - Formatted date string
 */
const formatDate = (date) => {
  return date instanceof Date
    ? date.toISOString()
    : new Date(date).toISOString();
};

module.exports = {
  generateId,
  parsePagination,
  createPaginationResponse,
  sleep,
  sanitizeObject,
  formatDate,
};
