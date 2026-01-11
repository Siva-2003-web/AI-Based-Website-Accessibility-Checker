const {
  reportGenerator,
  reportExporter,
  scoreCalculator,
} = require("../services");
const { AuditResult } = require("../models");

/**
 * Enhanced Report Controller
 * Handles report generation, exports, and score breakdowns
 */

/**
 * Generate detailed report for an audit
 * GET /api/audits/:auditId/report
 */
exports.generateDetailedReport = async (req, res, next) => {
  try {
    const { auditId } = req.params;
    const options = req.query;

    // Get audit data from database
    const audit = await AuditResult.findOne({ auditId });

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    if (audit.status !== "completed") {
      return res.status(400).json({
        success: false,
        message: "Audit is not completed yet",
      });
    }

    // Generate report
    const report = reportGenerator.generateReport(
      {
        url: audit.url,
        issues: audit.issues,
        passedChecks: audit.passedChecks || [],
        pageInfo: audit.pageInfo,
        analysisDetails: audit.analysisDetails || {},
        screenshot: audit.screenshot,
      },
      options
    );

    res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export report to specified format
 * GET /api/audits/:auditId/export
 */
exports.exportAuditReport = async (req, res, next) => {
  try {
    const { auditId } = req.params;
    const { format = "pdf" } = req.query;
    const options = req.body || {};

    // Validate format
    const validFormats = ["pdf", "json", "csv", "html"];
    if (!validFormats.includes(format.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid format. Supported: ${validFormats.join(", ")}`,
      });
    }

    // Get audit data
    const audit = await AuditResult.findOne({ auditId });

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    // Generate report
    const report = reportGenerator.generateReport(
      {
        url: audit.url,
        issues: audit.issues,
        passedChecks: audit.passedChecks || [],
        pageInfo: audit.pageInfo,
        analysisDetails: audit.analysisDetails || {},
      },
      options
    );

    // Export to buffer
    const { buffer, filename, mimeType } = await reportExporter.getExportBuffer(
      report,
      format,
      { filename: `audit-${auditId}`, ...options }
    );

    // Set response headers
    res.setHeader("Content-Type", mimeType);
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", buffer.length);

    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

/**
 * Export report to all formats
 * POST /api/audits/:auditId/export-all
 */
exports.exportAllFormats = async (req, res, next) => {
  try {
    const { auditId } = req.params;
    const options = req.body || {};

    // Get audit data
    const audit = await AuditResult.findOne({ auditId });

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    // Generate report
    const report = reportGenerator.generateReport({
      url: audit.url,
      issues: audit.issues,
      passedChecks: audit.passedChecks || [],
      pageInfo: audit.pageInfo,
      analysisDetails: audit.analysisDetails || {},
    });

    // Export all formats
    const exports = await reportExporter.exportAll(
      report,
      `audit-${auditId}`,
      options
    );

    res.status(200).json({
      success: true,
      exports: {
        pdf: { filename: exports.pdf.filename, size: exports.pdf.size },
        json: { filename: exports.json.filename, size: exports.json.size },
        csv: { filename: exports.csv.filename, rowCount: exports.csv.rowCount },
        html: { filename: exports.html.filename, size: exports.html.size },
      },
      message: "Reports exported successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get detailed score breakdown for an audit
 * GET /api/audits/:auditId/scores
 */
exports.getScoreBreakdown = async (req, res, next) => {
  try {
    const { auditId } = req.params;

    const audit = await AuditResult.findOne({ auditId });

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    // Calculate detailed scores
    const scores = scoreCalculator.calculateScores(
      audit.issues,
      audit.passedChecks || []
    );

    res.status(200).json({
      success: true,
      auditId,
      scores,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get executive summary for an audit
 * GET /api/audits/:auditId/summary
 */
exports.getExecutiveSummary = async (req, res, next) => {
  try {
    const { auditId } = req.params;

    const audit = await AuditResult.findOne({ auditId });

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    // Generate report and extract summary
    const report = reportGenerator.generateReport({
      url: audit.url,
      issues: audit.issues,
      passedChecks: audit.passedChecks || [],
      pageInfo: audit.pageInfo,
    });

    res.status(200).json({
      success: true,
      auditId,
      summary: report.summary,
      wcagCompliance: report.wcagCompliance,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Compare two audits
 * GET /api/audits/compare/:auditId1/:auditId2
 */
exports.compareAudits = async (req, res, next) => {
  try {
    const { auditId1, auditId2 } = req.params;

    const [audit1, audit2] = await Promise.all([
      AuditResult.findOne({ auditId: auditId1 }),
      AuditResult.findOne({ auditId: auditId2 }),
    ]);

    if (!audit1 || !audit2) {
      return res.status(404).json({
        success: false,
        message: "One or both audits not found",
      });
    }

    // Calculate scores for both
    const scores1 = scoreCalculator.calculateScores(audit1.issues, []);
    const scores2 = scoreCalculator.calculateScores(audit2.issues, []);

    // Generate comparison
    const comparison = {
      audit1: {
        auditId: auditId1,
        url: audit1.url,
        date: audit1.createdAt,
        overallScore: scores1.overall,
        grade: scores1.grade,
        totalIssues: audit1.issues.length,
        categories: scores1.categories,
      },
      audit2: {
        auditId: auditId2,
        url: audit2.url,
        date: audit2.createdAt,
        overallScore: scores2.overall,
        grade: scores2.grade,
        totalIssues: audit2.issues.length,
        categories: scores2.categories,
      },
      changes: {
        scoreChange: scores2.overall - scores1.overall,
        issueChange: audit2.issues.length - audit1.issues.length,
        improved: scores2.overall > scores1.overall,
        categoryChanges: {},
      },
    };

    // Calculate category changes
    for (const category of Object.keys(scores1.categories)) {
      comparison.changes.categoryChanges[category] = {
        scoreChange:
          scores2.categories[category].score -
          scores1.categories[category].score,
        issueChange:
          scores2.categories[category].issues -
          scores1.categories[category].issues,
      };
    }

    // Find fixed and new issues
    const audit1RuleIds = new Set(audit1.issues.map((i) => i.ruleId));
    const audit2RuleIds = new Set(audit2.issues.map((i) => i.ruleId));

    comparison.changes.fixedIssues = [...audit1RuleIds].filter(
      (id) => !audit2RuleIds.has(id)
    );
    comparison.changes.newIssues = [...audit2RuleIds].filter(
      (id) => !audit1RuleIds.has(id)
    );

    res.status(200).json({
      success: true,
      comparison,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get WCAG compliance status
 * GET /api/audits/:auditId/compliance
 */
exports.getComplianceStatus = async (req, res, next) => {
  try {
    const { auditId } = req.params;

    const audit = await AuditResult.findOne({ auditId });

    if (!audit) {
      return res.status(404).json({
        success: false,
        message: "Audit not found",
      });
    }

    const scores = scoreCalculator.calculateScores(audit.issues, []);

    res.status(200).json({
      success: true,
      auditId,
      url: audit.url,
      compliance: scores.wcagCompliance,
      targetLevel: "AA",
      recommendation: scores.wcagCompliance.levelAA.compliant
        ? "Site meets WCAG 2.1 Level AA requirements"
        : `Fix ${
            scores.wcagCompliance.levelA.issues +
            scores.wcagCompliance.levelAA.issues
          } issues to achieve Level AA compliance`,
    });
  } catch (error) {
    next(error);
  }
};
