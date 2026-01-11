const { Session } = require("../models");

class SessionService {
  /**
   * Create a new session
   */
  async createSession(sessionData) {
    const session = new Session({
      ...sessionData,
      startedAt: new Date(),
      lastActivityAt: new Date(),
    });
    return await session.save();
  }

  /**
   * Get session by sessionId
   */
  async getSessionById(sessionId) {
    return await Session.findOne({ sessionId })
      .populate("audits")
      .populate("reports");
  }

  /**
   * Get session by MongoDB _id
   */
  async getSessionByObjectId(id) {
    return await Session.findById(id).populate("audits").populate("reports");
  }

  /**
   * Find or create session
   */
  async findOrCreateSession(sessionId, sessionData = {}) {
    let session = await Session.findOne({ sessionId });

    if (!session) {
      session = await this.createSession({
        sessionId,
        ...sessionData,
      });
    } else {
      // Update last activity
      session.lastActivityAt = new Date();
      await session.save();
    }

    return session;
  }

  /**
   * Update session activity
   */
  async logActivity(sessionId, action, details = {}) {
    return await Session.findOneAndUpdate(
      { sessionId },
      {
        $push: {
          activity: {
            action,
            details,
            timestamp: new Date(),
          },
        },
        lastActivityAt: new Date(),
      },
      { new: true }
    );
  }

  /**
   * Add audit to session
   */
  async addAuditToSession(sessionId, auditObjectId) {
    return await Session.findOneAndUpdate(
      { sessionId },
      {
        $push: { audits: auditObjectId },
        lastActivityAt: new Date(),
      },
      { new: true }
    );
  }

  /**
   * Add report to session
   */
  async addReportToSession(sessionId, reportObjectId) {
    return await Session.findOneAndUpdate(
      { sessionId },
      {
        $push: { reports: reportObjectId },
        lastActivityAt: new Date(),
      },
      { new: true }
    );
  }

  /**
   * Get all sessions with pagination
   */
  async getSessions({
    page = 1,
    limit = 10,
    status,
    sortBy = "lastActivityAt",
    sortOrder = "desc",
  }) {
    const query = {};

    if (status) query.status = status;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

    const [sessions, total] = await Promise.all([
      Session.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select("-activity")
        .lean(),
      Session.countDocuments(query),
    ]);

    return {
      sessions,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update session status
   */
  async updateSessionStatus(sessionId, status) {
    return await Session.findOneAndUpdate(
      { sessionId },
      { status },
      { new: true }
    );
  }

  /**
   * Expire session
   */
  async expireSession(sessionId) {
    return await this.updateSessionStatus(sessionId, "expired");
  }

  /**
   * Terminate session
   */
  async terminateSession(sessionId) {
    return await this.updateSessionStatus(sessionId, "terminated");
  }

  /**
   * Delete session
   */
  async deleteSession(sessionId) {
    return await Session.findOneAndDelete({ sessionId });
  }

  /**
   * Clean up expired sessions
   */
  async cleanupExpiredSessions(expirationHours = 24) {
    const expirationDate = new Date(
      Date.now() - expirationHours * 60 * 60 * 1000
    );

    return await Session.updateMany(
      {
        status: "active",
        lastActivityAt: { $lt: expirationDate },
      },
      { status: "expired" }
    );
  }

  /**
   * Get session statistics
   */
  async getSessionStats() {
    const stats = await Session.aggregate([
      {
        $group: {
          _id: null,
          totalSessions: { $sum: 1 },
          activeSessions: {
            $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] },
          },
          expiredSessions: {
            $sum: { $cond: [{ $eq: ["$status", "expired"] }, 1, 0] },
          },
          avgAuditsPerSession: { $avg: { $size: "$audits" } },
        },
      },
    ]);

    return (
      stats[0] || {
        totalSessions: 0,
        activeSessions: 0,
        expiredSessions: 0,
        avgAuditsPerSession: 0,
      }
    );
  }
}

module.exports = new SessionService();
