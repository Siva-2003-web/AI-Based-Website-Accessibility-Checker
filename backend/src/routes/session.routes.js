const express = require("express");
const router = express.Router();
const { sessionController } = require("../controllers");

// Routes

// GET /api/sessions/stats - Get session statistics (must be before /:sessionId)
router.get("/stats", sessionController.getSessionStats);

// POST /api/sessions/cleanup - Cleanup expired sessions
router.post("/cleanup", sessionController.cleanupSessions);

// POST /api/sessions/find-or-create - Find or create session
router.post("/find-or-create", sessionController.findOrCreateSession);

// GET /api/sessions - Get all sessions with pagination
router.get("/", sessionController.getSessions);

// POST /api/sessions - Create a new session
router.post("/", sessionController.createSession);

// GET /api/sessions/:sessionId - Get single session
router.get("/:sessionId", sessionController.getSessionById);

// POST /api/sessions/:sessionId/activity - Log activity
router.post("/:sessionId/activity", sessionController.logActivity);

// PATCH /api/sessions/:sessionId/expire - Expire session
router.patch("/:sessionId/expire", sessionController.expireSession);

// PATCH /api/sessions/:sessionId/terminate - Terminate session
router.patch("/:sessionId/terminate", sessionController.terminateSession);

// DELETE /api/sessions/:sessionId - Delete session
router.delete("/:sessionId", sessionController.deleteSession);

module.exports = router;
