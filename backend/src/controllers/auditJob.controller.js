const { auditProcessor, jobQueue } = require("../services");
const { validationResult } = require("express-validator");

/**
 * Submit a new audit job
 * POST /api/audit
 */
exports.submitAudit = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: errors.array(),
      });
    }

    const { url, auditType = "accessibility", options = {} } = req.body;
    let htmlContent = null;

    // Check if file was uploaded
    if (req.file) {
      htmlContent = req.file.buffer.toString("utf-8");
    }

    // Validate that either URL or file is provided
    if (!url && !htmlContent) {
      return res.status(400).json({
        success: false,
        message: "Either URL or HTML file must be provided",
      });
    }

    // Validate URL format if provided
    if (url) {
      try {
        new URL(url);
      } catch (e) {
        return res.status(400).json({
          success: false,
          message: "Invalid URL format",
        });
      }
    }

    // Submit audit job
    const result = await auditProcessor.submitAudit({
      url,
      htmlContent,
      auditType,
      options,
    });

    res.status(202).json({
      success: true,
      message: "Audit job submitted successfully",
      data: {
        jobId: result.jobId,
        status: result.status,
        statusUrl: `/api/audit/${result.jobId}/status`,
        resultsUrl: `/api/audit/${result.jobId}/results`,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get audit job status
 * GET /api/audit/:jobId/status
 */
exports.getJobStatus = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const status = auditProcessor.getJobStatus(jobId);

    if (!status) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    // Calculate percentage for frontend
    const percentComplete = status.progress;

    res.status(200).json({
      success: true,
      message: "Job status retrieved",
      data: {
        jobId: status.jobId,
        status: status.status,
        progress: {
          percent: percentComplete,
          steps: status.steps,
        },
        timing: {
          estimatedTimeRemaining: status.estimatedTimeRemaining,
          createdAt: status.createdAt,
          startedAt: status.startedAt,
          completedAt: status.completedAt,
        },
        error: status.error,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get audit job results
 * GET /api/audit/:jobId/results
 */
exports.getJobResults = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const result = await auditProcessor.getJobResults(jobId);

    console.log("getJobResults response:", { jobId, result });

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    if (result.status === "pending" || result.status === "running") {
      return res.status(202).json({
        success: true,
        message: "Audit is still in progress",
        data: {
          jobId,
          status: result.status,
          statusUrl: `/api/audit/${jobId}/status`,
        },
      });
    }

    if (result.status === "failed") {
      return res.status(500).json({
        success: false,
        message: "Audit failed",
        data: {
          jobId,
          status: result.status,
          error: result.error,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: "Audit results retrieved",
      data: result.result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get queue statistics
 * GET /api/audit/queue/stats
 */
exports.getQueueStats = async (req, res, next) => {
  try {
    const stats = jobQueue.getStats();

    res.status(200).json({
      success: true,
      message: "Queue statistics retrieved",
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel an audit job
 * DELETE /api/audit/:jobId
 */
exports.cancelJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    const job = jobQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    if (job.status === "completed" || job.status === "failed") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel a completed or failed job",
      });
    }

    // Mark as failed/cancelled
    jobQueue.failJob(jobId, new Error("Cancelled by user"));

    res.status(200).json({
      success: true,
      message: "Job cancelled successfully",
      data: {
        jobId,
        status: "cancelled",
      },
    });
  } catch (error) {
    next(error);
  }
};
