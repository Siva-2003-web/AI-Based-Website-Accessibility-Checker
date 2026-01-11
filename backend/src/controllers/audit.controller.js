const { auditService } = require("../services");
const { validationResult } = require("express-validator");

/**
 * Create a new audit
 * POST /api/audits
 */
exports.createAudit = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { url, auditType, sessionId } = req.body;

    const audit = await auditService.createAudit({
      url,
      auditType: auditType || "full",
      sessionId,
    });

    res.status(201).json({
      success: true,
      message: "Audit created successfully",
      data: audit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all audits with pagination
 * GET /api/audits
 */
exports.getAudits = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      auditType,
      url,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const result = await auditService.getAudits({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      auditType,
      url,
      sortBy,
      sortOrder,
    });

    res.status(200).json({
      success: true,
      message: "Audits retrieved successfully",
      data: result.audits,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single audit by ID
 * GET /api/audits/:auditId
 */
exports.getAuditById = async (req, res, next) => {
  try {
    const { auditId } = req.params;

    const audit = await auditService.getAuditById(auditId);

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Audit retrieved successfully",
      data: audit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update audit results
 * PUT /api/audits/:auditId/results
 */
exports.updateAuditResults = async (req, res, next) => {
  try {
    const { auditId } = req.params;
    const results = req.body;

    const audit = await auditService.updateAuditResults(auditId, results);

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Audit results updated successfully",
      data: audit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update audit status
 * PATCH /api/audits/:auditId/status
 */
exports.updateAuditStatus = async (req, res, next) => {
  try {
    const { auditId } = req.params;
    const { status } = req.body;

    const validStatuses = ["pending", "running", "completed", "failed"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${validStatuses.join(", ")}`,
      });
    }

    const audit = await auditService.updateAuditStatus(auditId, status);

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Audit status updated successfully",
      data: audit,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete audit
 * DELETE /api/audits/:auditId
 */
exports.deleteAudit = async (req, res, next) => {
  try {
    const { auditId } = req.params;

    const audit = await auditService.deleteAudit(auditId);

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Audit deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get audit statistics
 * GET /api/audits/stats
 */
exports.getAuditStats = async (req, res, next) => {
  try {
    const stats = await auditService.getAuditStats();

    res.status(200).json({
      success: true,
      message: "Audit statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get recent audits
 * GET /api/audits/recent
 */
exports.getRecentAudits = async (req, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const audits = await auditService.getRecentAudits(parseInt(limit));

    res.status(200).json({
      success: true,
      message: "Recent audits retrieved successfully",
      data: audits,
    });
  } catch (error) {
    next(error);
  }
};
