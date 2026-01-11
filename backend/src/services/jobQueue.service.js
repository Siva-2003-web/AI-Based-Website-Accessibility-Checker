const { v4: uuidv4 } = require("uuid");
const EventEmitter = require("events");

/**
 * Simple in-memory job queue for audit processing
 * For production, consider using Bull with Redis
 */
class JobQueue extends EventEmitter {
  constructor() {
    super();
    this.jobs = new Map();
    this.processingQueue = [];
    this.isProcessing = false;
    this.concurrency = 2; // Process 2 jobs at a time
    this.activeJobs = 0;
  }

  /**
   * Create a new job
   */
  createJob(type, data) {
    const jobId = `job_${uuidv4()}`;
    const job = {
      id: jobId,
      type,
      data,
      status: "pending",
      progress: 0,
      result: null,
      error: null,
      createdAt: new Date(),
      startedAt: null,
      completedAt: null,
      estimatedTimeRemaining: null,
      steps: {
        fetching: { status: "pending", progress: 0 },
        analyzing: { status: "pending", progress: 0 },
        scoring: { status: "pending", progress: 0 },
        generating: { status: "pending", progress: 0 },
      },
    };

    this.jobs.set(jobId, job);
    this.processingQueue.push(jobId);
    this.emit("job:created", job);

    // Start processing if not already
    this.processNext();

    return job;
  }

  /**
   * Get job by ID
   */
  getJob(jobId) {
    return this.jobs.get(jobId);
  }

  /**
   * Update job progress
   */
  updateJobProgress(jobId, progress, step = null, stepProgress = null) {
    const job = this.jobs.get(jobId);
    if (!job) return null;

    job.progress = progress;

    if (step && stepProgress !== null) {
      job.steps[step] = {
        status: stepProgress >= 100 ? "completed" : "running",
        progress: stepProgress,
      };
    }

    // Estimate time remaining based on progress
    if (job.startedAt && progress > 0) {
      const elapsed = Date.now() - job.startedAt.getTime();
      const estimated = (elapsed / progress) * (100 - progress);
      job.estimatedTimeRemaining = Math.round(estimated / 1000); // in seconds
    }

    this.emit("job:progress", job);
    return job;
  }

  /**
   * Update job step status
   */
  updateJobStep(jobId, step, status, progress = 0) {
    const job = this.jobs.get(jobId);
    if (!job) return null;

    job.steps[step] = { status, progress };
    this.emit("job:step", job, step);
    return job;
  }

  /**
   * Mark job as running
   */
  startJob(jobId) {
    const job = this.jobs.get(jobId);
    if (!job) return null;

    job.status = "running";
    job.startedAt = new Date();
    this.emit("job:started", job);
    return job;
  }

  /**
   * Complete job with result
   */
  completeJob(jobId, result) {
    const job = this.jobs.get(jobId);
    if (!job) return null;

    job.status = "completed";
    job.progress = 100;
    job.result = result;
    job.completedAt = new Date();
    job.estimatedTimeRemaining = 0;

    // Mark all steps as completed
    Object.keys(job.steps).forEach((step) => {
      job.steps[step] = { status: "completed", progress: 100 };
    });

    this.activeJobs--;
    this.emit("job:completed", job);
    this.processNext();
    return job;
  }

  /**
   * Fail job with error
   */
  failJob(jobId, error) {
    const job = this.jobs.get(jobId);
    if (!job) return null;

    job.status = "failed";
    job.error = error.message || error;
    job.completedAt = new Date();

    this.activeJobs--;
    this.emit("job:failed", job);
    this.processNext();
    return job;
  }

  /**
   * Process next job in queue
   */
  async processNext() {
    if (this.activeJobs >= this.concurrency) return;
    if (this.processingQueue.length === 0) return;

    const jobId = this.processingQueue.shift();
    const job = this.jobs.get(jobId);

    if (!job || job.status !== "pending") {
      this.processNext();
      return;
    }

    this.activeJobs++;
    this.startJob(jobId);
    this.emit("job:process", job);
  }

  /**
   * Get all jobs (with optional filter)
   */
  getAllJobs(status = null) {
    const jobs = Array.from(this.jobs.values());
    if (status) {
      return jobs.filter((job) => job.status === status);
    }
    return jobs;
  }

  /**
   * Delete job
   */
  deleteJob(jobId) {
    const job = this.jobs.get(jobId);
    if (job) {
      this.jobs.delete(jobId);
      return true;
    }
    return false;
  }

  /**
   * Clean up old completed jobs
   */
  cleanup(maxAgeMs = 24 * 60 * 60 * 1000) {
    // Default 24 hours
    const now = Date.now();
    let cleaned = 0;

    for (const [jobId, job] of this.jobs) {
      if (job.completedAt && now - job.completedAt.getTime() > maxAgeMs) {
        this.jobs.delete(jobId);
        cleaned++;
      }
    }

    return cleaned;
  }

  /**
   * Get queue statistics
   */
  getStats() {
    const jobs = Array.from(this.jobs.values());
    return {
      total: jobs.length,
      pending: jobs.filter((j) => j.status === "pending").length,
      running: jobs.filter((j) => j.status === "running").length,
      completed: jobs.filter((j) => j.status === "completed").length,
      failed: jobs.filter((j) => j.status === "failed").length,
      activeJobs: this.activeJobs,
      queueLength: this.processingQueue.length,
    };
  }
}

// Singleton instance
const jobQueue = new JobQueue();

module.exports = jobQueue;
