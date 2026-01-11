const express = require("express");
const router = express.Router();
const { body } = require("express-validator");
const { auditController } = require("../controllers");

// Validation middleware
const createAuditValidation = [
  body("url")
    .notEmpty()
    .withMessage("URL is required")
    .isURL()
    .withMessage("Must be a valid URL"),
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

// GET /api/audits/stats - Get audit statistics (must be before /:auditId)
router.get("/stats", auditController.getAuditStats);

// GET /api/audits/recent - Get recent audits (must be before /:auditId)
router.get("/recent", auditController.getRecentAudits);

// GET /api/audits - Get all audits with pagination
router.get("/", auditController.getAudits);

// POST /api/audits - Create a new audit
router.post("/", createAuditValidation, auditController.createAudit);

// GET /api/audits/:auditId - Get single audit
router.get("/:auditId", auditController.getAuditById);

// PUT /api/audits/:auditId/results - Update audit results
router.put("/:auditId/results", auditController.updateAuditResults);

// PATCH /api/audits/:auditId/status - Update audit status
router.patch("/:auditId/status", auditController.updateAuditStatus);

// DELETE /api/audits/:auditId - Delete audit
router.delete("/:auditId", auditController.deleteAudit);

module.exports = router;
