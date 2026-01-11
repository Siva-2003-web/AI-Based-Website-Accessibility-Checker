/**
 * Pagination Utilities
 * Provides consistent pagination for API responses
 */

/**
 * Parse pagination parameters from query
 */
function parsePaginationParams(query) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const skip = (page - 1) * limit;

  return { page, limit, skip };
}

/**
 * Create pagination metadata
 */
function createPaginationMeta(total, page, limit) {
  const totalPages = Math.ceil(total / limit);

  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
    nextPage: page < totalPages ? page + 1 : null,
    previousPage: page > 1 ? page - 1 : null,
  };
}

/**
 * Paginate an array
 */
function paginateArray(items, page, limit) {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedItems = items.slice(startIndex, endIndex);

  return {
    items: paginatedItems,
    pagination: createPaginationMeta(items.length, page, limit),
  };
}

/**
 * Build MongoDB pagination query
 */
function buildMongoQuery(query, options = {}) {
  const { page, limit, skip } = parsePaginationParams(query);

  // Sort options
  const sortField = query.sortBy || options.defaultSort || "createdAt";
  const sortOrder = query.sortOrder === "asc" ? 1 : -1;
  const sort = { [sortField]: sortOrder };

  // Filter options
  const filter = {};

  if (options.filterFields) {
    for (const field of options.filterFields) {
      if (query[field] !== undefined) {
        filter[field] = query[field];
      }
    }
  }

  // Search options
  if (query.search && options.searchFields) {
    filter.$or = options.searchFields.map((field) => ({
      [field]: { $regex: query.search, $options: "i" },
    }));
  }

  // Date range
  if (query.startDate || query.endDate) {
    filter.createdAt = {};
    if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
    if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
  }

  return { filter, sort, skip, limit, page };
}

/**
 * Paginated response helper
 */
function paginatedResponse(res, data, pagination, options = {}) {
  return res.status(200).json({
    success: true,
    message: options.message || "Data retrieved successfully",
    data,
    pagination,
    ...(options.meta && { meta: options.meta }),
  });
}

/**
 * Cursor-based pagination (for large datasets)
 */
function parseCursorParams(query) {
  return {
    cursor: query.cursor || null,
    limit: Math.min(100, Math.max(1, parseInt(query.limit) || 20)),
    direction: query.direction === "prev" ? "prev" : "next",
  };
}

/**
 * Build cursor-based query
 */
function buildCursorQuery(cursor, direction, sortField = "createdAt") {
  if (!cursor) return {};

  const operator = direction === "next" ? "$lt" : "$gt";
  return { [sortField]: { [operator]: cursor } };
}

/**
 * Create cursor pagination metadata
 */
function createCursorMeta(items, limit, cursorField = "createdAt") {
  if (items.length === 0) {
    return { hasMore: false, nextCursor: null, prevCursor: null };
  }

  return {
    hasMore: items.length === limit,
    nextCursor: items.length > 0 ? items[items.length - 1][cursorField] : null,
    prevCursor: items.length > 0 ? items[0][cursorField] : null,
  };
}

module.exports = {
  parsePaginationParams,
  createPaginationMeta,
  paginateArray,
  buildMongoQuery,
  paginatedResponse,
  parseCursorParams,
  buildCursorQuery,
  createCursorMeta,
};
