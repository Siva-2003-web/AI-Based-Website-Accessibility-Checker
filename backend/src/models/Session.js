const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
  {
    // Session identification
    sessionId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    // User information (anonymous or authenticated)
    user: {
      id: String,
      email: String,
      name: String,
      isAnonymous: { type: Boolean, default: true },
    },

    // Session metadata
    userAgent: String,
    ipAddress: String,

    // Device information
    device: {
      type: { type: String }, // desktop, mobile, tablet
      os: String,
      browser: String,
      browserVersion: String,
    },

    // Session activity
    activity: [
      {
        action: {
          type: String,
          enum: [
            "audit_started",
            "audit_completed",
            "report_generated",
            "report_exported",
            "page_view",
          ],
        },
        details: mongoose.Schema.Types.Mixed,
        timestamp: { type: Date, default: Date.now },
      },
    ],

    // Audit references
    audits: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "AuditResult",
      },
    ],

    // Reports generated in this session
    reports: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Report",
      },
    ],

    // Session status
    status: {
      type: String,
      enum: ["active", "expired", "terminated"],
      default: "active",
    },

    // Session timing
    startedAt: {
      type: Date,
      default: Date.now,
    },
    lastActivityAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for session lookup and cleanup
// sessionSchema.index({ sessionId: 1 }); // Removed duplicate
sessionSchema.index({ status: 1, expiresAt: 1 });
sessionSchema.index({ lastActivityAt: 1 });

// Virtual for session duration
sessionSchema.virtual("duration").get(function () {
  const endTime = this.status === "active" ? new Date() : this.lastActivityAt;
  return endTime - this.startedAt;
});

// Virtual for audit count
sessionSchema.virtual("auditCount").get(function () {
  return this.audits ? this.audits.length : 0;
});

// Pre-save middleware to generate sessionId
sessionSchema.pre("save", function (next) {
  if (!this.sessionId) {
    this.sessionId = `sess_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
  }
  next();
});

// Method to log activity
sessionSchema.methods.logActivity = function (action, details = {}) {
  this.activity.push({ action, details, timestamp: new Date() });
  this.lastActivityAt = new Date();
  return this.save();
};

// Static method to find or create session
sessionSchema.statics.findOrCreate = async function (
  sessionId,
  sessionData = {}
) {
  let session = await this.findOne({ sessionId });

  if (!session) {
    session = await this.create({
      sessionId,
      ...sessionData,
    });
  }

  return session;
};

module.exports = mongoose.model("Session", sessionSchema);
