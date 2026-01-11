const Queue = require("bull");
const EventEmitter = require("events");

/**
 * Enhanced Job Queue Service with Bull + Redis
 * Handles concurrent audits, rate limiting, and retry logic
 */
class EnhancedJobQueue extends EventEmitter {
  constructor() {
    super();
    this.queues = {};
    this.isRedisMode = false;

    // In-memory fallback queue
    this.memoryJobs = new Map();
    this.memoryQueue = [];
    this.activeJobs = 0;

    // Configuration
    this.config = {
      concurrency: 3,
      maxRetries: 3,
      retryDelay: 5000,
      jobTimeout: 300000, // 5 minutes
      rateLimitMax: 10,
      rateLimitDuration: 60000, // 1 minute
    };

    // Rate limiting tracking
    this.rateLimitMap = new Map();
  }

  /**
   * Initialize Bull queues with Redis
   */
  async initWithRedis(redisConfig = {}) {
    const config = {
      redis: {
        host: redisConfig.host || process.env.REDIS_HOST || "localhost",
        port: redisConfig.port || process.env.REDIS_PORT || 6379,
        password: redisConfig.password || process.env.REDIS_PASSWORD,
      },
    };

    try {
      // Create queues
      this.queues.audit = new Queue("accessibility-audit", config);
      this.queues.report = new Queue("report-generation", config);
      this.queues.export = new Queue("export-processing", config);

      // Setup event handlers for each queue
      for (const [name, queue] of Object.entries(this.queues)) {
        this.setupQueueEvents(name, queue);
      }

      // Test connection
      await this.queues.audit.isReady();

      console.log("Bull queues initialized with Redis");
      this.isRedisMode = true;
      return true;
    } catch (error) {
      console.error("Bull queue initialization failed:", error.message);
      console.log("Falling back to in-memory queue");
      this.isRedisMode = false;
      return false;
    }
  }

  /**
   * Setup event handlers for a queue
   */
  setupQueueEvents(name, queue) {
    queue.on("completed", (job, result) => {
      this.emit("job:completed", { queue: name, jobId: job.id, result });
      console.log(`Job ${job.id} completed in ${name} queue`);
    });

    queue.on("failed", (job, error) => {
      this.emit("job:failed", {
        queue: name,
        jobId: job.id,
        error: error.message,
      });
      console.error(`Job ${job.id} failed in ${name} queue:`, error.message);
    });

    queue.on("progress", (job, progress) => {
      this.emit("job:progress", { queue: name, jobId: job.id, progress });
    });

    queue.on("stalled", (job) => {
      console.warn(`Job ${job.id} stalled in ${name} queue`);
      this.emit("job:stalled", { queue: name, jobId: job.id });
    });

    queue.on("error", (error) => {
      console.error(`Queue ${name} error:`, error.message);
      this.emit("queue:error", { queue: name, error: error.message });
    });
  }

  /**
   * Add job to queue with rate limiting
   */
  async addJob(queueName, data, options = {}) {
    // Check rate limit
    const clientId = options.clientId || "default";
    if (!this.checkRateLimit(clientId)) {
      throw new Error("Rate limit exceeded. Please try again later.");
    }

    const jobOptions = {
      attempts: options.attempts || this.config.maxRetries,
      backoff: {
        type: "exponential",
        delay: options.retryDelay || this.config.retryDelay,
      },
      timeout: options.timeout || this.config.jobTimeout,
      removeOnComplete: options.removeOnComplete !== false ? 100 : false,
      removeOnFail: options.removeOnFail !== false ? 50 : false,
      priority: options.priority || 0,
      delay: options.delay || 0,
    };

    if (this.isRedisMode && this.queues[queueName]) {
      const job = await this.queues[queueName].add(data, jobOptions);
      return {
        id: job.id,
        queue: queueName,
        status: "queued",
        createdAt: new Date().toISOString(),
      };
    }

    // Fallback to memory queue
    return this.addToMemoryQueue(queueName, data, jobOptions);
  }

  /**
   * Add to memory queue (fallback)
   */
  addToMemoryQueue(queueName, data, options) {
    const jobId = `mem-${Date.now()}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;

    const job = {
      id: jobId,
      queue: queueName,
      data,
      options,
      status: "pending",
      progress: 0,
      attempts: 0,
      maxAttempts: options.attempts || 3,
      createdAt: new Date().toISOString(),
      steps: {},
    };

    this.memoryJobs.set(jobId, job);
    this.memoryQueue.push(jobId);

    // Emit for processing
    setImmediate(() => this.processMemoryQueue());

    return {
      id: jobId,
      queue: queueName,
      status: "queued",
      createdAt: job.createdAt,
    };
  }

  /**
   * Process memory queue
   */
  async processMemoryQueue() {
    if (this.activeJobs >= this.config.concurrency) return;
    if (this.memoryQueue.length === 0) return;

    const jobId = this.memoryQueue.shift();
    const job = this.memoryJobs.get(jobId);

    if (!job || job.status !== "pending") return;

    this.activeJobs++;
    job.status = "running";
    job.startedAt = new Date().toISOString();

    this.emit("job:process", job);
  }

  /**
   * Update job progress
   */
  async updateProgress(jobId, progress, step = null, stepProgress = null) {
    if (this.isRedisMode) {
      // Find job in Bull queues
      for (const queue of Object.values(this.queues)) {
        const job = await queue.getJob(jobId);
        if (job) {
          await job.progress({ overall: progress, step, stepProgress });
          return;
        }
      }
    }

    // Memory fallback
    const job = this.memoryJobs.get(jobId);
    if (job) {
      job.progress = progress;
      if (step) job.currentStep = step;
      if (stepProgress !== null) {
        job.steps[step] = { progress: stepProgress };
      }
      this.emit("job:progress", { jobId, progress, step, stepProgress });
    }
  }

  /**
   * Complete job
   */
  async completeJob(jobId, result) {
    if (this.isRedisMode) {
      // Bull handles this automatically
      return;
    }

    const job = this.memoryJobs.get(jobId);
    if (job) {
      job.status = "completed";
      job.completedAt = new Date().toISOString();
      job.result = result;
      this.activeJobs--;
      this.emit("job:completed", { jobId, result });

      // Process next job
      setImmediate(() => this.processMemoryQueue());
    }
  }

  /**
   * Fail job with retry logic
   */
  async failJob(jobId, error) {
    const job = this.memoryJobs.get(jobId);
    if (!job) return;

    job.attempts++;
    job.lastError = error.message || error;

    if (job.attempts < job.maxAttempts) {
      // Retry with exponential backoff
      const delay = this.config.retryDelay * Math.pow(2, job.attempts - 1);
      console.log(
        `Retrying job ${jobId} in ${delay}ms (attempt ${job.attempts + 1}/${
          job.maxAttempts
        })`
      );

      job.status = "pending";
      job.nextRetryAt = new Date(Date.now() + delay).toISOString();

      setTimeout(() => {
        this.memoryQueue.push(jobId);
        this.processMemoryQueue();
      }, delay);
    } else {
      job.status = "failed";
      job.failedAt = new Date().toISOString();
      this.emit("job:failed", { jobId, error: job.lastError });
    }

    this.activeJobs--;
    setImmediate(() => this.processMemoryQueue());
  }

  /**
   * Get job status
   */
  async getJob(jobId) {
    if (this.isRedisMode) {
      for (const [queueName, queue] of Object.entries(this.queues)) {
        const job = await queue.getJob(jobId);
        if (job) {
          const state = await job.getState();
          return {
            id: job.id,
            queue: queueName,
            data: job.data,
            status: state,
            progress: job.progress(),
            attempts: job.attemptsMade,
            createdAt: new Date(job.timestamp).toISOString(),
            processedAt: job.processedOn
              ? new Date(job.processedOn).toISOString()
              : null,
            finishedAt: job.finishedOn
              ? new Date(job.finishedOn).toISOString()
              : null,
            failedReason: job.failedReason,
          };
        }
      }
      return null;
    }

    return this.memoryJobs.get(jobId) || null;
  }

  /**
   * Cancel/remove job
   */
  async cancelJob(jobId) {
    if (this.isRedisMode) {
      for (const queue of Object.values(this.queues)) {
        const job = await queue.getJob(jobId);
        if (job) {
          await job.remove();
          return true;
        }
      }
      return false;
    }

    const job = this.memoryJobs.get(jobId);
    if (job) {
      job.status = "cancelled";
      this.memoryJobs.delete(jobId);
      const idx = this.memoryQueue.indexOf(jobId);
      if (idx > -1) this.memoryQueue.splice(idx, 1);
      return true;
    }
    return false;
  }

  /**
   * Check rate limit
   */
  checkRateLimit(clientId) {
    const now = Date.now();
    const windowStart = now - this.config.rateLimitDuration;

    if (!this.rateLimitMap.has(clientId)) {
      this.rateLimitMap.set(clientId, []);
    }

    const requests = this.rateLimitMap.get(clientId);

    // Remove old requests outside window
    const validRequests = requests.filter((time) => time > windowStart);
    this.rateLimitMap.set(clientId, validRequests);

    if (validRequests.length >= this.config.rateLimitMax) {
      return false;
    }

    validRequests.push(now);
    return true;
  }

  /**
   * Get queue statistics
   */
  async getStats(queueName = null) {
    const stats = {};

    if (this.isRedisMode) {
      const queues = queueName
        ? { [queueName]: this.queues[queueName] }
        : this.queues;

      for (const [name, queue] of Object.entries(queues)) {
        if (!queue) continue;

        const [waiting, active, completed, failed, delayed] = await Promise.all(
          [
            queue.getWaitingCount(),
            queue.getActiveCount(),
            queue.getCompletedCount(),
            queue.getFailedCount(),
            queue.getDelayedCount(),
          ]
        );

        stats[name] = { waiting, active, completed, failed, delayed };
      }
    } else {
      // Memory queue stats
      const jobs = Array.from(this.memoryJobs.values());
      stats.memory = {
        waiting: jobs.filter((j) => j.status === "pending").length,
        active: jobs.filter((j) => j.status === "running").length,
        completed: jobs.filter((j) => j.status === "completed").length,
        failed: jobs.filter((j) => j.status === "failed").length,
        total: jobs.length,
      };
    }

    return stats;
  }

  /**
   * Pause queue
   */
  async pauseQueue(queueName) {
    if (this.isRedisMode && this.queues[queueName]) {
      await this.queues[queueName].pause();
      return true;
    }
    return false;
  }

  /**
   * Resume queue
   */
  async resumeQueue(queueName) {
    if (this.isRedisMode && this.queues[queueName]) {
      await this.queues[queueName].resume();
      return true;
    }
    return false;
  }

  /**
   * Clean old jobs
   */
  async cleanOldJobs(queueName, gracePeriod = 3600000, status = "completed") {
    if (this.isRedisMode && this.queues[queueName]) {
      const cleaned = await this.queues[queueName].clean(gracePeriod, status);
      return cleaned.length;
    }

    // Memory cleanup
    const cutoff = Date.now() - gracePeriod;
    let cleaned = 0;

    for (const [jobId, job] of this.memoryJobs.entries()) {
      const jobTime = new Date(
        job.completedAt || job.failedAt || job.createdAt
      ).getTime();
      if (job.status === status && jobTime < cutoff) {
        this.memoryJobs.delete(jobId);
        cleaned++;
      }
    }

    return cleaned;
  }

  /**
   * Get waiting jobs
   */
  async getWaitingJobs(queueName, start = 0, end = 10) {
    if (this.isRedisMode && this.queues[queueName]) {
      return await this.queues[queueName].getWaiting(start, end);
    }

    return Array.from(this.memoryJobs.values())
      .filter((j) => j.queue === queueName && j.status === "pending")
      .slice(start, end);
  }

  /**
   * Get failed jobs
   */
  async getFailedJobs(queueName, start = 0, end = 10) {
    if (this.isRedisMode && this.queues[queueName]) {
      return await this.queues[queueName].getFailed(start, end);
    }

    return Array.from(this.memoryJobs.values())
      .filter((j) => j.queue === queueName && j.status === "failed")
      .slice(start, end);
  }

  /**
   * Retry failed job
   */
  async retryJob(jobId) {
    if (this.isRedisMode) {
      for (const queue of Object.values(this.queues)) {
        const job = await queue.getJob(jobId);
        if (job) {
          await job.retry();
          return true;
        }
      }
      return false;
    }

    const job = this.memoryJobs.get(jobId);
    if (job && job.status === "failed") {
      job.status = "pending";
      job.attempts = 0;
      this.memoryQueue.push(jobId);
      setImmediate(() => this.processMemoryQueue());
      return true;
    }
    return false;
  }

  /**
   * Close all queues
   */
  async close() {
    if (this.isRedisMode) {
      for (const queue of Object.values(this.queues)) {
        await queue.close();
      }
    }
  }
}

module.exports = new EnhancedJobQueue();
