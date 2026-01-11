const express = require("express");
const router = express.Router();
const comparisonController = require("../controllers/comparison.controller");

/**
 * Comparison Routes
 * Handles audit comparison and history
 */

// Compare multiple audits (query: ?reports=id1,id2,id3)
router.get("/", comparisonController.compareAudits);

// Get improvement metrics between two audits
router.get(
  "/:auditId1/:auditId2/metrics",
  comparisonController.getImprovementMetrics
);

// Compare two audits (detailed)
router.get("/:auditId1/:auditId2", comparisonController.compareTwoAudits);

module.exports = router;
