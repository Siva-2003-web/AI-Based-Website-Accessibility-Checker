const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const { reportController } = require("../controllers");

// Validation middleware
const createReportValidation = [
  body("title")
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 3, max: 200 })
    .withMessage("Title must be between 3 and 200 characters"),
  body("type")
    .optional()
    .isIn(["single-audit", "comparison", "trend-analysis", "summary"])
    .withMessage("Invalid report type"),
  body("format")
    .optional()
    .isIn(["pdf", "html", "json", "csv"])
    .withMessage("Invalid report format"),
];

// Routes

// GET /api/reports/stats - Get report statistics (must be before /:reportId)
router.get("/stats", reportController.getReportStats);

// POST /api/reports/cleanup - Cleanup expired reports
router.post("/cleanup", reportController.cleanupReports);

// GET /api/reports/shared/:shareToken - Get shared report by token
router.get("/shared/:shareToken", reportController.getReportByShareToken);

// GET /api/reports - Get all reports with pagination
router.get("/", reportController.getReports);

// POST /api/reports - Create a new report
router.post("/", createReportValidation, reportController.createReport);

// GET /api/reports/:reportId - Get single report
router.get("/:reportId", reportController.getReportById);

// PUT /api/reports/:reportId/complete - Complete report generation
router.put("/:reportId/complete", reportController.completeReport);

// POST /api/reports/:reportId/share - Generate share link
router.post("/:reportId/share", reportController.generateShareLink);

// DELETE /api/reports/:reportId/share - Revoke share link
router.delete("/:reportId/share", reportController.revokeShareLink);

// DELETE /api/reports/:reportId - Delete report
router.delete("/:reportId", reportController.deleteReport);

module.exports = router;
