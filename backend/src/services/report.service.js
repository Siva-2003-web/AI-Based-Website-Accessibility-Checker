const { Report } = require("../models");

class ReportService {
  /**
   * Create a new report
   */
  async createReport(reportData) {
    const report = new Report({
      ...reportData,
      status: "completed", // Auto-complete for frontend-created reports
      generatedAt: new Date(),
    });
    return await report.save();
  }

  /**
   * Get report by reportId
   */
  async getReportById(reportId) {
    return await Report.findOne({ reportId })
      .populate("audits")
      .populate("sessionId");
  }

  /**
   * Get report by MongoDB _id
   */
  async getReportByObjectId(id) {
    return await Report.findById(id).populate("audits").populate("sessionId");
  }

  /**
   * Get report by share token
   */
  async getReportByShareToken(shareToken) {
    const report = await Report.findOne({
      "sharing.shareToken": shareToken,
      "sharing.isPublic": true,
    }).populate("audits");

    if (report) {
      // Check if share link has expired
      if (report.sharing.expiresAt && new Date() > report.sharing.expiresAt) {
        return null;
      }
      // Increment access count
      await report.incrementAccessCount();
    }

    return report;
  }

  /**
   * Get all reports with pagination
   */
  async getReports({
    page = 1,
    limit = 10,
    type,
    format,
    status,
    sessionId,
    sortBy = "createdAt",
    sortOrder = "desc",
  }) {
    const query = {};

    if (type) query.type = type;
    if (format) query.format = format;
    if (status) query.status = status;
    if (sessionId) query.sessionId = sessionId;

    const skip = (page - 1) * limit;
    const sort = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

    const [reports, total] = await Promise.all([
      Report.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .select("-data.charts -data.tables")
        .lean(),
      Report.countDocuments(query),
    ]);

    return {
      reports,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update report status
   */
  async updateReportStatus(reportId, status, additionalData = {}) {
    return await Report.findOneAndUpdate(
      { reportId },
      { status, ...additionalData },
      { new: true }
    );
  }

  /**
   * Complete report generation
   */
  async completeReport(reportId, reportData) {
    return await Report.findOneAndUpdate(
      { reportId },
      {
        ...reportData,
        status: "completed",
        generatedAt: new Date(),
      },
      { new: true }
    );
  }

  /**
   * Fail report generation
   */
  async failReport(reportId, errorMessage) {
    return await Report.findOneAndUpdate(
      { reportId },
      {
        status: "failed",
        errorMessage,
      },
      { new: true }
    );
  }

  /**
   * Generate share link
   */
  async generateShareLink(reportId, expirationDays = 7) {
    const report = await Report.findOne({ reportId });

    if (!report) {
      throw new Error("Report not found");
    }

    await report.generateShareToken(expirationDays);
    return report;
  }

  /**
   * Revoke share link
   */
  async revokeShareLink(reportId) {
    return await Report.findOneAndUpdate(
      { reportId },
      {
        "sharing.isPublic": false,
        "sharing.shareToken": null,
        "sharing.expiresAt": null,
      },
      { new: true }
    );
  }

  /**
   * Delete report
   */
  async deleteReport(reportId) {
    return await Report.findOneAndDelete({ reportId });
  }

  /**
   * Get reports by session
   */
  async getReportsBySession(sessionId) {
    return await Report.find({ sessionId })
      .sort({ createdAt: -1 })
      .populate("audits");
  }

  /**
   * Get report statistics
   */
  async getReportStats() {
    const stats = await Report.aggregate([
      {
        $group: {
          _id: null,
          totalReports: { $sum: 1 },
          completedReports: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          sharedReports: {
            $sum: { $cond: ["$sharing.isPublic", 1, 0] },
          },
          pdfReports: {
            $sum: { $cond: [{ $eq: ["$format", "pdf"] }, 1, 0] },
          },
        },
      },
    ]);

    return (
      stats[0] || {
        totalReports: 0,
        completedReports: 0,
        sharedReports: 0,
        pdfReports: 0,
      }
    );
  }

  /**
   * Cleanup expired reports
   */
  async cleanupExpiredReports(expirationDays = 30) {
    const expirationDate = new Date(
      Date.now() - expirationDays * 24 * 60 * 60 * 1000
    );

    return await Report.deleteMany({
      createdAt: { $lt: expirationDate },
      "sharing.isPublic": false,
    });
  }
}

module.exports = new ReportService();
