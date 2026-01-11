const wcagReference = require("../services/wcagReference.service");

/**
 * WCAG Reference Controller
 * Provides WCAG standards reference endpoints
 */

/**
 * Get all WCAG criteria
 * GET /api/wcag
 */
exports.getAllCriteria = async (req, res, next) => {
  try {
    const { level, principle, search } = req.query;

    let criteria;

    if (search) {
      criteria = wcagReference.searchCriteria(search);
    } else if (level) {
      criteria = wcagReference.getCriteriaByLevel(level.toUpperCase());
    } else if (principle) {
      criteria = wcagReference.getCriteriaByPrinciple(principle);
    } else {
      criteria = wcagReference.getAllCriteria();
    }

    res.status(200).json({
      success: true,
      count: criteria.length,
      data: criteria,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single WCAG criterion
 * GET /api/wcag/:criterion
 */
exports.getCriterion = async (req, res, next) => {
  try {
    const { criterion } = req.params;

    const data = wcagReference.getCriterion(criterion);

    if (!data) {
      return res.status(404).json({
        success: false,
        message: `WCAG criterion ${criterion} not found`,
      });
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get WCAG quick reference
 * GET /api/wcag/reference/quick
 */
exports.getQuickReference = async (req, res, next) => {
  try {
    const reference = wcagReference.getQuickReference();

    res.status(200).json({
      success: true,
      data: reference,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get WCAG statistics
 * GET /api/wcag/stats
 */
exports.getStatistics = async (req, res, next) => {
  try {
    const stats = wcagReference.getStatistics();

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get criteria by level
 * GET /api/wcag/level/:level
 */
exports.getCriteriaByLevel = async (req, res, next) => {
  try {
    const { level } = req.params;

    if (!["A", "AA", "AAA"].includes(level.toUpperCase())) {
      return res.status(400).json({
        success: false,
        message: "Invalid level. Must be A, AA, or AAA",
      });
    }

    const criteria = wcagReference.getCriteriaByLevel(level.toUpperCase());

    res.status(200).json({
      success: true,
      level: level.toUpperCase(),
      count: criteria.length,
      data: criteria,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get criteria by principle
 * GET /api/wcag/principle/:principle
 */
exports.getCriteriaByPrinciple = async (req, res, next) => {
  try {
    const { principle } = req.params;
    const validPrinciples = [
      "perceivable",
      "operable",
      "understandable",
      "robust",
    ];

    if (!validPrinciples.includes(principle.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `Invalid principle. Must be one of: ${validPrinciples.join(
          ", "
        )}`,
      });
    }

    const criteria = wcagReference.getCriteriaByPrinciple(principle);

    res.status(200).json({
      success: true,
      principle: principle.charAt(0).toUpperCase() + principle.slice(1),
      count: criteria.length,
      data: criteria,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Search criteria
 * GET /api/wcag/search
 */
exports.searchCriteria = async (req, res, next) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({
        success: false,
        message: "Search query must be at least 2 characters",
      });
    }

    const results = wcagReference.searchCriteria(q);

    res.status(200).json({
      success: true,
      query: q,
      count: results.length,
      data: results,
    });
  } catch (error) {
    next(error);
  }
};
