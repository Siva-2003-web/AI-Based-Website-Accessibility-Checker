const { sessionService } = require("../services");
const { validationResult } = require("express-validator");

/**
 * Create a new session
 * POST /api/sessions
 */
exports.createSession = async (req, res, next) => {
  try {
    const { userAgent, ipAddress, device } = req.body;

    const session = await sessionService.createSession({
      userAgent: userAgent || req.get("User-Agent"),
      ipAddress: ipAddress || req.ip,
      device,
    });

    res.status(201).json({
      success: true,
      message: "Session created successfully",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get or create session
 * POST /api/sessions/find-or-create
 */
exports.findOrCreateSession = async (req, res, next) => {
  try {
    const { sessionId, userAgent, ipAddress, device } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: "Session ID is required",
      });
    }

    const session = await sessionService.findOrCreateSession(sessionId, {
      userAgent: userAgent || req.get("User-Agent"),
      ipAddress: ipAddress || req.ip,
      device,
    });

    res.status(200).json({
      success: true,
      message: "Session retrieved/created successfully",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all sessions with pagination
 * GET /api/sessions
 */
exports.getSessions = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      sortBy = "lastActivityAt",
      sortOrder = "desc",
    } = req.query;

    const result = await sessionService.getSessions({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      sortBy,
      sortOrder,
    });

    res.status(200).json({
      success: true,
      message: "Sessions retrieved successfully",
      data: result.sessions,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single session by ID
 * GET /api/sessions/:sessionId
 */
exports.getSessionById = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await sessionService.getSessionById(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Session retrieved successfully",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Log session activity
 * POST /api/sessions/:sessionId/activity
 */
exports.logActivity = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { action, details } = req.body;

    const validActions = [
      "audit_started",
      "audit_completed",
      "report_generated",
      "report_exported",
      "page_view",
    ];
    if (!validActions.includes(action)) {
      return res.status(400).json({
        success: false,
        message: `Invalid action. Must be one of: ${validActions.join(", ")}`,
      });
    }

    const session = await sessionService.logActivity(
      sessionId,
      action,
      details
    );

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Activity logged successfully",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Expire session
 * PATCH /api/sessions/:sessionId/expire
 */
exports.expireSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await sessionService.expireSession(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Session expired successfully",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Terminate session
 * PATCH /api/sessions/:sessionId/terminate
 */
exports.terminateSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await sessionService.terminateSession(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Session terminated successfully",
      data: session,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete session
 * DELETE /api/sessions/:sessionId
 */
exports.deleteSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await sessionService.deleteSession(sessionId);

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Session deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get session statistics
 * GET /api/sessions/stats
 */
exports.getSessionStats = async (req, res, next) => {
  try {
    const stats = await sessionService.getSessionStats();

    res.status(200).json({
      success: true,
      message: "Session statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cleanup expired sessions
 * POST /api/sessions/cleanup
 */
exports.cleanupSessions = async (req, res, next) => {
  try {
    const { expirationHours = 24 } = req.body;

    const result = await sessionService.cleanupExpiredSessions(
      parseInt(expirationHours)
    );

    res.status(200).json({
      success: true,
      message: "Session cleanup completed",
      data: {
        modifiedCount: result.modifiedCount,
      },
    });
  } catch (error) {
    next(error);
  }
};
