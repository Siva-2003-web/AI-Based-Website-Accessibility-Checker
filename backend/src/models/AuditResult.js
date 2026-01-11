const mongoose = require("mongoose");

const auditResultSchema = new mongoose.Schema(
  {
    // Audit identification
    auditId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // Target information
    url: {
      type: String,
      required: true,
      trim: true,
    },

    // Audit type (accessibility, performance, security, etc.)
    auditType: {
      type: String,
      required: true,
      enum: [
        "accessibility",
        "performance",
        "security",
        "seo",
        "best-practices",
        "full",
      ],
      default: "full",
    },

    // Overall score (composite of all scores)
    score: {
      overall: { type: Number, min: 0, max: 100 },
      contrast: { type: Number, min: 0, max: 100 },
      aria: { type: Number, min: 0, max: 100 },
      keyboard: { type: Number, min: 0, max: 100 },
      semantic: { type: Number, min: 0, max: 100 },
      altText: { type: Number, min: 0, max: 100 },
    },

    // Detailed scores by category (legacy field, kept for compatibility)
    scores: {
      accessibility: { type: Number, min: 0, max: 100 },
      performance: { type: Number, min: 0, max: 100 },
      security: { type: Number, min: 0, max: 100 },
      seo: { type: Number, min: 0, max: 100 },
      bestPractices: { type: Number, min: 0, max: 100 },
    },

    // Issues found during audit
    issues: [
      {
        id: String,
        type: {
          type: String,
          enum: ["error", "warning", "info", "success"],
        },
        category: String,
        title: String,
        description: String,
        impact: {
          type: String,
          enum: ["critical", "serious", "moderate", "minor"],
        },
        element: String,
        selector: String,
        recommendation: String,
        wcagCriteria: String,
        helpUrl: String,
      },
    ],

    // Summary statistics
    summary: {
      totalIssues: { type: Number, default: 0 },
      criticalIssues: { type: Number, default: 0 },
      seriousIssues: { type: Number, default: 0 },
      moderateIssues: { type: Number, default: 0 },
      minorIssues: { type: Number, default: 0 },
      passedChecks: { type: Number, default: 0 },
    },

    // Page metadata
    pageInfo: {
      title: String,
      description: String,
      language: String,
      viewport: String,
      loadTime: Number,
      pageSize: Number,
    },

    // Audit metadata
    status: {
      type: String,
      enum: ["pending", "running", "completed", "failed"],
      default: "pending",
    },

    errorMessage: String,

    // Timestamps
    startedAt: Date,
    completedAt: Date,

    // Session reference (optional)
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for faster queries
auditResultSchema.index({ url: 1, createdAt: -1 });
auditResultSchema.index({ status: 1 });
auditResultSchema.index({ "scores.accessibility": 1 });

// Virtual for duration
auditResultSchema.virtual("duration").get(function () {
  if (this.startedAt && this.completedAt) {
    return this.completedAt - this.startedAt;
  }
  return null;
});

// Pre-save middleware to generate auditId
auditResultSchema.pre("save", function (next) {
  if (!this.auditId) {
    this.auditId = `audit_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
  }
  next();
});

module.exports = mongoose.model("AuditResult", auditResultSchema);
