const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const { uploadToMemory } = require("../config/multer");
const auditJobController = require("../controllers/auditJob.controller");

// Validation middleware
const submitAuditValidation = [
  body("url")
    .optional()
    .isURL({ require_protocol: true })
    .withMessage("Must be a valid URL with protocol (http:// or https://)"),
  body("auditType")
    .optional()
    .isIn([
      "accessibility",
      "performance",
      "security",
      "seo",
      "best-practices",
      "full",
    ])
    .withMessage("Invalid audit type"),
];

// Routes

/**
 * @route   POST /api/audit
 * @desc    Submit a new audit job (URL or HTML file)
 * @access  Public
 */
router.post(
  "/",
  uploadToMemory.single("htmlFile"),
  submitAuditValidation,
  auditJobController.submitAudit
);

/**
 * @route   GET /api/audit/queue/stats
 * @desc    Get queue statistics (must be before :jobId routes)
 * @access  Public
 */
router.get("/queue/stats", auditJobController.getQueueStats);

/**
 * @route   GET /api/audit/:jobId/status
 * @desc    Get audit job status with progress
 * @access  Public
 */
router.get("/:jobId/status", auditJobController.getJobStatus);

/**
 * @route   GET /api/audit/:jobId/results
 * @desc    Get audit job results
 * @access  Public
 */
router.get("/:jobId/results", auditJobController.getJobResults);

/**
 * @route   DELETE /api/audit/:jobId
 * @desc    Cancel an audit job
 * @access  Public
 */
router.delete("/:jobId", auditJobController.cancelJob);

module.exports = router;
