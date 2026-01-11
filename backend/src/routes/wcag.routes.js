const express = require("express");
const router = express.Router();
const wcagController = require("../controllers/wcag.controller");

/**
 * WCAG Reference Routes
 * Provides access to WCAG 2.1 standards reference
 */

// Get all criteria (with optional filters)
router.get("/", wcagController.getAllCriteria);

// Get quick reference (organized by principle)
router.get("/reference/quick", wcagController.getQuickReference);

// Get statistics
router.get("/stats", wcagController.getStatistics);

// Search criteria
router.get("/search", wcagController.searchCriteria);

// Get criteria by level
router.get("/level/:level", wcagController.getCriteriaByLevel);

// Get criteria by principle
router.get("/principle/:principle", wcagController.getCriteriaByPrinciple);

// Get single criterion (must be last to avoid conflicts)
router.get("/:criterion", wcagController.getCriterion);

module.exports = router;
