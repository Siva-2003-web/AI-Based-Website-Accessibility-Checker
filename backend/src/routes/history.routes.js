const express = require("express");
const router = express.Router();
const comparisonController = require("../controllers/comparison.controller");

/**
 * History Routes
 * Handles audit history for URLs
 */

// Get audit history for a URL
router.get("/", comparisonController.getAuditHistory);

module.exports = router;
