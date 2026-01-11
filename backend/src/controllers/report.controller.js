const { reportService } = require("../services");
const { validationResult } = require("express-validator");

/**
 * Create a new report
 * POST /api/reports
 */
exports.createReport = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const {
      title,
      description,
      type,
      format,
      audits,
      auditId,
      sessionId,
      tags,
    } = req.body;

    // Support both single auditId and audits array
    const auditIds = audits || (auditId ? [auditId] : []);

    const report = await reportService.createReport({
      title,
      description,
      type: type || "single-audit",
      format: format || "json",
      audits: auditIds,
      sessionId,
      tags,
    });

    // Return response in format expected by frontend
    res.status(201).json({
      success: true,
      message: "Report created successfully",
      data: {
        id: report.reportId || report._id,
        auditId: auditId || (auditIds.length > 0 ? auditIds[0] : null),
        title: report.title,
        description: report.description,
        result: report.data?.result || {
          url: report.metadata?.url || "",
          score: report.data?.score || { overall: 0 },
          totalIssues: report.data?.totalIssues || 0,
          timestamp: report.generatedAt || new Date(),
        },
        savedAt: report.generatedAt || report.createdAt || new Date(),
        tags: report.tags || tags || [],
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all reports with pagination
 * GET /api/reports
 */
exports.getReports = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      type,
      format,
      status,
      sessionId,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // Map frontend sortBy field names to backend field names
    const sortByMap = {
      savedAt: "generatedAt",
      score: "data.score.overall",
      url: "metadata.url",
      createdAt: "createdAt",
    };

    const result = await reportService.getReports({
      page: parseInt(page),
      limit: parseInt(limit),
      type,
      format,
      status,
      sessionId,
      sortBy: sortByMap[sortBy] || sortBy,
      sortOrder,
    });

    // Transform reports to frontend expected format
    const transformedReports = result.reports.map((report) => ({
      id: report.reportId || report._id,
      auditId: report.audits?.[0] || null,
      title: report.title,
      description: report.description,
      url: report.metadata?.url || "",
      score: report.data?.score?.overall || 0,
      totalIssues: report.data?.totalIssues || 0,
      savedAt: report.generatedAt || report.createdAt,
      tags: report.tags || [],
    }));

    res.status(200).json({
      success: true,
      message: "Reports retrieved successfully",
      data: transformedReports,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single report by ID
 * GET /api/reports/:reportId
 */
exports.getReportById = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const report = await reportService.getReportById(reportId);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Report retrieved successfully",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get report by share token
 * GET /api/reports/shared/:shareToken
 */
exports.getReportByShareToken = async (req, res, next) => {
  try {
    const { shareToken } = req.params;

    const report = await reportService.getReportByShareToken(shareToken);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Shared report not found or has expired",
      });
    }

    res.status(200).json({
      success: true,
      message: "Shared report retrieved successfully",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Complete report generation
 * PUT /api/reports/:reportId/complete
 */
exports.completeReport = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const reportData = req.body;

    const report = await reportService.completeReport(reportId, reportData);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Report completed successfully",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate share link for report
 * POST /api/reports/:reportId/share
 */
exports.generateShareLink = async (req, res, next) => {
  try {
    const { reportId } = req.params;
    const { expirationDays = 7 } = req.body;

    const report = await reportService.generateShareLink(
      reportId,
      parseInt(expirationDays)
    );

    res.status(200).json({
      success: true,
      message: "Share link generated successfully",
      data: {
        shareToken: report.sharing.shareToken,
        expiresAt: report.sharing.expiresAt,
        shareUrl: `${
          process.env.FRONTEND_URL || "http://localhost:5173"
        }/shared/${report.sharing.shareToken}`,
      },
    });
  } catch (error) {
    if (error.message === "Report not found") {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }
    next(error);
  }
};

/**
 * Revoke share link for report
 * DELETE /api/reports/:reportId/share
 */
exports.revokeShareLink = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const report = await reportService.revokeShareLink(reportId);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Share link revoked successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete report
 * DELETE /api/reports/:reportId
 */
exports.deleteReport = async (req, res, next) => {
  try {
    const { reportId } = req.params;

    const report = await reportService.deleteReport(reportId);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Report deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get report statistics
 * GET /api/reports/stats
 */
exports.getReportStats = async (req, res, next) => {
  try {
    const stats = await reportService.getReportStats();

    res.status(200).json({
      success: true,
      message: "Report statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cleanup expired reports
 * POST /api/reports/cleanup
 */
exports.cleanupReports = async (req, res, next) => {
  try {
    const { expirationDays = 30 } = req.body;

    const result = await reportService.cleanupExpiredReports(
      parseInt(expirationDays)
    );

    res.status(200).json({
      success: true,
      message: "Report cleanup completed",
      data: {
        deletedCount: result.deletedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};
