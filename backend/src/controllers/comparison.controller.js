const comparisonService = require("../services/comparison.service");

/**
 * Comparison Controller
 * Handles audit comparison endpoints
 */

/**
 * Compare multiple audits
 * GET /api/compare?reports=id1,id2,id3
 */
exports.compareAudits = async (req, res, next) => {
  try {
    const { reports } = req.query;

    if (!reports) {
      return res.status(400).json({
        success: false,
        message:
          "Missing reports parameter. Provide comma-separated audit IDs.",
      });
    }

    const auditIds = reports.split(",").map((id) => id.trim());

    if (auditIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least 2 audit IDs required for comparison",
      });
    }

    if (auditIds.length > 10) {
      return res.status(400).json({
        success: false,
        message: "Maximum 10 audits can be compared at once",
      });
    }

    const comparison = await comparisonService.compareAudits(auditIds);

    res.status(200).json({
      success: true,
      data: comparison,
    });
  } catch (error) {
    if (error.message === "At least 2 audits required for comparison") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

/**
 * Compare two audits specifically (detailed)
 * GET /api/compare/:auditId1/:auditId2
 */
exports.compareTwoAudits = async (req, res, next) => {
  try {
    const { auditId1, auditId2 } = req.params;

    const comparison = await comparisonService.compareTwoAudits(
      auditId1,
      auditId2
    );

    res.status(200).json({
      success: true,
      data: comparison,
    });
  } catch (error) {
    if (error.message === "One or both audits not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};

/**
 * Get audit history for a URL
 * GET /api/history
 */
exports.getAuditHistory = async (req, res, next) => {
  try {
    const { url, limit = 10 } = req.query;

    if (!url) {
      return res.status(400).json({
        success: false,
        message: "URL parameter is required",
      });
    }

    const history = await comparisonService.getAuditHistory(url, {
      limit: parseInt(limit),
    });

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get improvement metrics between audits
 * GET /api/compare/:auditId1/:auditId2/metrics
 */
exports.getImprovementMetrics = async (req, res, next) => {
  try {
    const { auditId1, auditId2 } = req.params;

    const comparison = await comparisonService.compareTwoAudits(
      auditId1,
      auditId2
    );

    // Extract key metrics
    const metrics = {
      scoreImprovement: comparison.changes.scoreChange,
      scorePercentChange: comparison.changes.scorePercentChange,
      issueReduction: -comparison.changes.issueChange,
      issuesFixed: comparison.changes.fixedIssues.length,
      newIssuesIntroduced: comparison.changes.newIssues.length,
      gradeChange: comparison.changes.gradeChange,
      categoryImprovements: Object.entries(comparison.changes.categoryChanges)
        .filter(([, data]) => data.scoreChange > 0)
        .map(([cat, data]) => ({
          category: cat,
          improvement: data.scoreChange,
        })),
      categoryRegressions: Object.entries(comparison.changes.categoryChanges)
        .filter(([, data]) => data.scoreChange < 0)
        .map(([cat, data]) => ({ category: cat, decline: data.scoreChange })),
      overallStatus: comparison.changes.improved
        ? "improved"
        : comparison.changes.scoreChange < 0
        ? "declined"
        : "unchanged",
    };

    res.status(200).json({
      success: true,
      beforeAudit: auditId1,
      afterAudit: auditId2,
      metrics,
    });
  } catch (error) {
    if (error.message === "One or both audits not found") {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }
    next(error);
  }
};
