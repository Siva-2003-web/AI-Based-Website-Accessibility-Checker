const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    // Report identification
    reportId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // Report title and description
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: String,

    // Report type
    type: {
      type: String,
      enum: ["single-audit", "comparison", "trend-analysis", "summary"],
      default: "single-audit",
    },

    // Export format
    format: {
      type: String,
      enum: ["pdf", "html", "json", "csv"],
      default: "pdf",
    },

    // Associated audits
    audits: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AuditResult",
      },
    ],

    // Report content/data
    data: {
      summary: {
        totalAudits: Number,
        averageScore: Number,
        totalIssues: Number,
        criticalIssues: Number,
      },
      charts: mongoose.Schema.Types.Mixed,
      tables: mongoose.Schema.Types.Mixed,
      recommendations: [String],
    },

    // File information (if exported)
    file: {
      filename: String,
      path: String,
      size: Number,
      mimeType: String,
    },

    // Sharing options
    sharing: {
      isPublic: { type: Boolean, default: false },
      shareToken: String,
      expiresAt: Date,
      accessCount: { type: Number, default: 0 },
    },

    // Report status
    status: {
      type: String,
      enum: ["generating", "completed", "failed"],
      default: "generating",
    },

    errorMessage: String,

    // Tags for categorization
    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    // Metadata (url, score, etc for quick access)
    metadata: {
      url: String,
      score: Number,
      totalIssues: Number,
    },

    // Session reference
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
    },

    // Generation timestamps
    generatedAt: Date,
    expiresAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
// reportSchema.index({ reportId: 1 }); // Removed duplicate
reportSchema.index({ sessionId: 1, createdAt: -1 });
reportSchema.index({ "sharing.shareToken": 1 });
reportSchema.index({ status: 1 });

// Pre-save middleware to generate reportId
reportSchema.pre("save", function (next) {
  if (!this.reportId) {
    this.reportId = `report_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
  }
  next();
});

// Method to generate share token
reportSchema.methods.generateShareToken = function (expirationDays = 7) {
  this.sharing.shareToken = `share_${Date.now()}_${Math.random()
    .toString(36)
    .substr(2, 16)}`;
  this.sharing.isPublic = true;
  this.sharing.expiresAt = new Date(
    Date.now() + expirationDays * 24 * 60 * 60 * 1000
  );
  return this.save();
};

// Method to increment access count
reportSchema.methods.incrementAccessCount = function () {
  this.sharing.accessCount += 1;
  return this.save();
};

module.exports = mongoose.model("Report", reportSchema);
