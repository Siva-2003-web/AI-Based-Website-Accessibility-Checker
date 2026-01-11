const { AuditResult } = require("../models");

class AuditService {
  /**
   * Create a new audit
   */
  async createAudit(auditData) {
    const audit = new AuditResult({
      ...auditData,
      status: "pending",
      startedAt: new Date(),
    });
    return await audit.save();
  }

  /**
   * Get audit by ID
   */
  async getAuditById(auditId) {
    return await AuditResult.findOne({ auditId }).populate("sessionId");
  }

  /**
   * Get audit by MongoDB _id
   */
  async getAuditByObjectId(id) {
    return await AuditResult.findById(id).populate("sessionId");
  }

  /**
   * Get all audits with pagination and filters
   */
  async getAudits({
    page = 1,
    limit = 10,
    status,
    auditType,
    url,
    sortBy = "createdAt",
    sortOrder = "desc",
  }) {
    const query = {};

    if (status) query.status = status;
    if (auditType) query.auditType = auditType;
    if (url) query.url = { $regex: url, $options: "i" };

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

    const [audits, total] = await Promise.all([
      AuditResult.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select("-issues") // Exclude issues for list view
        .lean(),
      AuditResult.countDocuments(query),
    ]);

    return {
      audits,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update audit status
   */
  async updateAuditStatus(auditId, status, additionalData = {}) {
    const updateData = { status, ...additionalData };

    if (status === "completed") {
      updateData.completedAt = new Date();
    }

    return await AuditResult.findOneAndUpdate({ auditId }, updateData, {
      new: true,
    });
  }

  /**
   * Update audit with results
   */
  async updateAuditResults(auditId, results) {
    const { score, scores, issues, summary, pageInfo } = results;

    return await AuditResult.findOneAndUpdate(
      { auditId },
      {
        score,
        scores,
        issues,
        summary,
        pageInfo,
        status: "completed",
        completedAt: new Date(),
      },
      { new: true }
    );
  }

  /**
   * Mark audit as failed
   */
  async failAudit(auditId, errorMessage) {
    return await AuditResult.findOneAndUpdate(
      { auditId },
      {
        status: "failed",
        errorMessage,
        completedAt: new Date(),
      },
      { new: true }
    );
  }

  /**
   * Delete audit
   */
  async deleteAudit(auditId) {
    return await AuditResult.findOneAndDelete({ auditId });
  }

  /**
   * Get audits by session
   */
  async getAuditsBySession(sessionId) {
    return await AuditResult.find({ sessionId }).sort({ createdAt: -1 });
  }

  /**
   * Get audit statistics
   */
  async getAuditStats() {
    const stats = await AuditResult.aggregate([
      {
        $group: {
          _id: null,
          totalAudits: { $sum: 1 },
          avgScore: { $avg: "$score" },
          avgAccessibilityScore: { $avg: "$scores.accessibility" },
          avgPerformanceScore: { $avg: "$scores.performance" },
          completedAudits: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          failedAudits: {
            $sum: { $cond: [{ $eq: ["$status", "failed"] }, 1, 0] },
          },
        },
      },
    ]);

    return (
      stats[0] || {
        totalAudits: 0,
        avgScore: 0,
        avgAccessibilityScore: 0,
        avgPerformanceScore: 0,
        completedAudits: 0,
        failedAudits: 0,
      }
    );
  }

  /**
   * Get recent audits
   */
  async getRecentAudits(limit = 10) {
    return await AuditResult.find({ status: "completed" })
      .sort({ createdAt: -1 })
      .limit(limit)
      .select("auditId url score scores.accessibility status createdAt")
      .lean();
  }
}

module.exports = new AuditService();
