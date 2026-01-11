const Redis = require("ioredis");
const { LRUCache } = require("lru-cache");
const crypto = require("crypto");

/**
 * Cache Service
 * Multi-layer caching with Redis (persistent) and LRU (memory)
 */
class CacheService {
  constructor() {
    this.redis = null;
    this.isRedisConnected = false;

    // In-memory LRU cache as fallback/layer 1
    this.memoryCache = new LRUCache({
      max: 500, // Maximum items
      maxSize: 50 * 1024 * 1024, // 50MB max
      sizeCalculation: (value) => JSON.stringify(value).length,
      ttl: 1000 * 60 * 30, // 30 minutes default
      updateAgeOnGet: true,
      updateAgeOnHas: true,
    });

    // Cache prefixes for organization
    this.prefixes = {
      audit: "audit:",
      report: "report:",
      wcag: "wcag:",
      url: "url:",
      score: "score:",
      comparison: "compare:",
    };

    // Default TTLs (in seconds)
    this.ttls = {
      audit: 3600, // 1 hour
      report: 7200, // 2 hours
      wcag: 86400, // 24 hours (static data)
      url: 1800, // 30 minutes
      score: 3600, // 1 hour
      comparison: 1800, // 30 minutes
    };
  }

  /**
   * Initialize Redis connection
   */
  async initRedis(config = {}) {
    const redisConfig = {
      host: config.host || process.env.REDIS_HOST || "localhost",
      port: config.port || process.env.REDIS_PORT || 6379,
      password: config.password || process.env.REDIS_PASSWORD,
      db: config.db || 0,
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    };

    try {
      this.redis = new Redis(redisConfig);

      this.redis.on("connect", () => {
        console.log("Redis connected successfully");
        this.isRedisConnected = true;
      });

      this.redis.on("error", (err) => {
        console.error("Redis connection error:", err.message);
        this.isRedisConnected = false;
      });

      this.redis.on("close", () => {
        console.log("Redis connection closed");
        this.isRedisConnected = false;
      });

      await this.redis.connect();
      return true;
    } catch (error) {
      console.error("Redis initialization failed:", error.message);
      console.log("Falling back to memory-only cache");
      this.isRedisConnected = false;
      return false;
    }
  }

  /**
   * Generate cache key from data
   */
  generateKey(prefix, data) {
    const hash = crypto
      .createHash("md5")
      .update(JSON.stringify(data))
      .digest("hex");
    return `${this.prefixes[prefix] || ""}${hash}`;
  }

  /**
   * Get from cache (memory first, then Redis)
   */
  async get(key) {
    // Try memory cache first
    const memValue = this.memoryCache.get(key);
    if (memValue !== undefined) {
      return memValue;
    }

    // Try Redis if available
    if (this.isRedisConnected && this.redis) {
      try {
        const redisValue = await this.redis.get(key);
        if (redisValue) {
          const parsed = JSON.parse(redisValue);
          // Store in memory cache for faster future access
          this.memoryCache.set(key, parsed);
          return parsed;
        }
      } catch (error) {
        console.error("Redis get error:", error.message);
      }
    }

    return null;
  }

  /**
   * Set in cache (both memory and Redis)
   */
  async set(key, value, options = {}) {
    const ttl = options.ttl || this.ttls[options.type] || 3600;

    // Set in memory cache
    this.memoryCache.set(key, value, { ttl: ttl * 1000 });

    // Set in Redis if available
    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.setex(key, ttl, JSON.stringify(value));
      } catch (error) {
        console.error("Redis set error:", error.message);
      }
    }
  }

  /**
   * Delete from cache
   */
  async delete(key) {
    this.memoryCache.delete(key);

    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.del(key);
      } catch (error) {
        console.error("Redis delete error:", error.message);
      }
    }
  }

  /**
   * Delete by pattern (Redis only)
   */
  async deleteByPattern(pattern) {
    if (this.isRedisConnected && this.redis) {
      try {
        const keys = await this.redis.keys(pattern);
        if (keys.length > 0) {
          await this.redis.del(...keys);
        }
        return keys.length;
      } catch (error) {
        console.error("Redis deleteByPattern error:", error.message);
        return 0;
      }
    }
    return 0;
  }

  /**
   * Check if key exists
   */
  async exists(key) {
    if (this.memoryCache.has(key)) {
      return true;
    }

    if (this.isRedisConnected && this.redis) {
      try {
        return (await this.redis.exists(key)) === 1;
      } catch (error) {
        console.error("Redis exists error:", error.message);
        return false;
      }
    }

    return false;
  }

  /**
   * Get or set (cache-aside pattern)
   */
  async getOrSet(key, fetchFn, options = {}) {
    // Try to get from cache
    const cached = await this.get(key);
    if (cached !== null) {
      return { data: cached, fromCache: true };
    }

    // Fetch fresh data
    const freshData = await fetchFn();

    // Store in cache
    await this.set(key, freshData, options);

    return { data: freshData, fromCache: false };
  }

  // ==================== Specialized Cache Methods ====================

  /**
   * Cache audit result
   */
  async cacheAuditResult(auditId, result) {
    const key = `${this.prefixes.audit}${auditId}`;
    await this.set(key, result, { type: "audit" });
  }

  /**
   * Get cached audit result
   */
  async getAuditResult(auditId) {
    const key = `${this.prefixes.audit}${auditId}`;
    return await this.get(key);
  }

  /**
   * Cache URL audit (for frequently audited sites)
   */
  async cacheUrlAudit(url, result) {
    const key = this.generateKey("url", { url: url.toLowerCase() });
    await this.set(key, { ...result, cachedAt: Date.now() }, { type: "url" });
  }

  /**
   * Get cached URL audit
   */
  async getUrlAudit(url, maxAgeMs = 1800000) {
    // 30 min default max age
    const key = this.generateKey("url", { url: url.toLowerCase() });
    const cached = await this.get(key);

    if (cached && Date.now() - cached.cachedAt < maxAgeMs) {
      return cached;
    }
    return null;
  }

  /**
   * Cache report
   */
  async cacheReport(reportId, report) {
    const key = `${this.prefixes.report}${reportId}`;
    await this.set(key, report, { type: "report" });
  }

  /**
   * Get cached report
   */
  async getReport(reportId) {
    const key = `${this.prefixes.report}${reportId}`;
    return await this.get(key);
  }

  /**
   * Cache WCAG criterion (long TTL since static)
   */
  async cacheWcagCriterion(criterionId, data) {
    const key = `${this.prefixes.wcag}${criterionId}`;
    await this.set(key, data, { type: "wcag" });
  }

  /**
   * Get cached WCAG criterion
   */
  async getWcagCriterion(criterionId) {
    const key = `${this.prefixes.wcag}${criterionId}`;
    return await this.get(key);
  }

  /**
   * Cache comparison result
   */
  async cacheComparison(auditIds, result) {
    const key = this.generateKey("comparison", { ids: auditIds.sort() });
    await this.set(key, result, { type: "comparison" });
  }

  /**
   * Get cached comparison
   */
  async getComparison(auditIds) {
    const key = this.generateKey("comparison", { ids: auditIds.sort() });
    return await this.get(key);
  }

  // ==================== Cache Statistics ====================

  /**
   * Get cache statistics
   */
  async getStats() {
    const stats = {
      memory: {
        size: this.memoryCache.size,
        maxSize: this.memoryCache.max,
        calculatedSize: this.memoryCache.calculatedSize,
      },
      redis: {
        connected: this.isRedisConnected,
        info: null,
      },
    };

    if (this.isRedisConnected && this.redis) {
      try {
        const info = await this.redis.info("memory");
        const keyCount = await this.redis.dbsize();
        stats.redis.info = {
          keyCount,
          memory: info.match(/used_memory_human:(.+)/)?.[1]?.trim(),
        };
      } catch (error) {
        console.error("Redis stats error:", error.message);
      }
    }

    return stats;
  }

  /**
   * Clear all caches
   */
  async clearAll() {
    this.memoryCache.clear();

    if (this.isRedisConnected && this.redis) {
      try {
        await this.redis.flushdb();
      } catch (error) {
        console.error("Redis flush error:", error.message);
      }
    }
  }

  /**
   * Clear cache by type
   */
  async clearByType(type) {
    const prefix = this.prefixes[type];
    if (!prefix) return;

    // Clear from memory cache (iterate and delete matching)
    for (const key of this.memoryCache.keys()) {
      if (key.startsWith(prefix)) {
        this.memoryCache.delete(key);
      }
    }

    // Clear from Redis
    await this.deleteByPattern(`${prefix}*`);
  }

  /**
   * Close Redis connection
   */
  async close() {
    if (this.redis) {
      await this.redis.quit();
      this.isRedisConnected = false;
    }
  }
}

module.exports = new CacheService();
