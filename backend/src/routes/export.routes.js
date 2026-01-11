const express = require("express");
const router = express.Router();
const exportController = require("../controllers/export.controller");

/**
 * Export Routes
 * Handles report generation and export in multiple formats
 */

// Generate detailed report
router.get("/audits/:auditId/report", exportController.generateDetailedReport);

// Export report to specific format (pdf, json, csv, html)
router.get("/audits/:auditId/export", exportController.exportAuditReport);

// Export report to all formats
router.post("/audits/:auditId/export-all", exportController.exportAllFormats);

// Get detailed score breakdown
router.get("/audits/:auditId/scores", exportController.getScoreBreakdown);

// Get executive summary
router.get("/audits/:auditId/summary", exportController.getExecutiveSummary);

// Get WCAG compliance status
router.get("/audits/:auditId/compliance", exportController.getComplianceStatus);

// Compare two audits
router.get(
  "/audits/compare/:auditId1/:auditId2",
  exportController.compareAudits
);

module.exports = router;
