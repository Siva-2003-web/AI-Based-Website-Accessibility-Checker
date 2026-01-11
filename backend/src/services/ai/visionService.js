const fs = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

/**
 * AI-Powered Computer Vision Service
 * Provides image captioning, alt text generation, and image analysis
 * Supports OpenAI Vision, HuggingFace, and caching
 */
class VisionService {
  constructor() {
    this.openaiClient = null;
    this.hfClient = null;

    // Cache for processed images
    this.imageCache = new Map();
    this.cacheMaxSize = 200;
    this.cacheDir = path.join(__dirname, "../../../cache/images");

    // Image type classifiers
    this.imagePatterns = {
      decorative: [
        /spacer/i,
        /divider/i,
        /separator/i,
        /border/i,
        /bg-/i,
        /background/i,
      ],
      icon: [
        /icon/i,
        /logo/i,
        /symbol/i,
        /arrow/i,
        /chevron/i,
        /menu/i,
        /social/i,
      ],
      chart: [
        /chart/i,
        /graph/i,
        /diagram/i,
        /infographic/i,
        /analytics/i,
        /data/i,
      ],
      photo: [/photo/i, /image/i, /picture/i, /portrait/i, /team/i, /profile/i],
    };
  }

  /**
   * Initialize OpenAI client
   */
  async initOpenAI(apiKey) {
    if (!apiKey) return;
    try {
      const { OpenAI } = require("openai");
      this.openaiClient = new OpenAI({ apiKey });
      await this.ensureCacheDir();
    } catch (error) {
      console.error("OpenAI initialization error:", error);
    }
  }

  /**
   * Initialize HuggingFace client
   */
  async initHuggingFace(apiKey) {
    if (!apiKey) return;
    try {
      const { HfInference } = require("@huggingface/inference");
      this.hfClient = new HfInference(apiKey);
      await this.ensureCacheDir();
    } catch (error) {
      console.error("HuggingFace initialization error:", error);
    }
  }

  /**
   * Ensure cache directory exists
   */
  async ensureCacheDir() {
    try {
      await fs.mkdir(this.cacheDir, { recursive: true });
    } catch (error) {
      // Directory may already exist
    }
  }

  /**
   * Analyze image and generate alt text
   */
  async analyzeImage(imageSource, options = {}) {
    const cacheKey = this.getCacheKey(imageSource);

    // Check cache first
    const cached = await this.checkCache(cacheKey);
    if (cached) return cached;

    // Determine image type from source
    const imageType = this.classifyImageType(imageSource);

    // If decorative, suggest empty alt
    if (imageType === "decorative") {
      const result = {
        altText: "",
        description: "Decorative image - use empty alt text",
        isDecorative: true,
        confidence: 0.9,
        imageType,
        source: "pattern-match",
      };
      await this.cacheResult(cacheKey, result);
      return result;
    }

    // Try AI-powered analysis
    let aiResult = null;
    if (this.openaiClient && options.useOpenAI !== false) {
      aiResult = await this.analyzeWithOpenAI(imageSource, options);
    } else if (this.hfClient && options.useHuggingFace !== false) {
      aiResult = await this.analyzeWithHuggingFace(imageSource, options);
    }

    // Build result
    const result =
      aiResult || this.generateFallbackAltText(imageSource, imageType);
    result.imageType = imageType;

    // Cache the result
    await this.cacheResult(cacheKey, result);

    return result;
  }

  /**
   * Analyze image with OpenAI Vision
   */
  async analyzeWithOpenAI(imageSource, options = {}) {
    try {
      let imageContent;

      // Handle different image source types
      if (imageSource.startsWith("data:")) {
        // Base64 data URL
        imageContent = { type: "image_url", image_url: { url: imageSource } };
      } else if (imageSource.startsWith("http")) {
        // Remote URL
        imageContent = { type: "image_url", image_url: { url: imageSource } };
      } else {
        // Local file - convert to base64
        const imageBuffer = await fs.readFile(imageSource);
        const base64 = imageBuffer.toString("base64");
        const mimeType = this.getMimeType(imageSource);
        imageContent = {
          type: "image_url",
          image_url: { url: `data:${mimeType};base64,${base64}` },
        };
      }

      // Accessibility-focused prompt
      const prompt =
        options.prompt ||
        `Analyze this image for web accessibility purposes. Provide:
1. A concise, descriptive alt text (max 125 characters)
2. Whether this appears to be a decorative image
3. If it's a chart/graph, describe the data it represents
4. Key visual elements for screen reader users

Respond in JSON format:
{
  "altText": "concise alt text here",
  "detailedDescription": "more detailed description if needed",
  "isDecorative": false,
  "isChart": false,
  "chartData": null,
  "keyElements": ["element1", "element2"],
  "suggestedContext": "context for complex images"
}`;

      const response = await this.openaiClient.chat.completions.create({
        model: options.model || "gpt-4-vision-preview",
        messages: [
          {
            role: "user",
            content: [{ type: "text", text: prompt }, imageContent],
          },
        ],
        max_tokens: 500,
      });

      const content = response.choices[0]?.message?.content;
      const parsed = this.parseJsonResponse(content);

      return {
        altText: parsed.altText || "",
        description: parsed.detailedDescription || parsed.altText,
        isDecorative: parsed.isDecorative || false,
        isChart: parsed.isChart || false,
        chartData: parsed.chartData,
        keyElements: parsed.keyElements || [],
        suggestedContext: parsed.suggestedContext,
        confidence: 0.85,
        source: "openai-vision",
      };
    } catch (error) {
      console.error("OpenAI Vision error:", error);
      return null;
    }
  }

  /**
   * Analyze image with HuggingFace
   */
  async analyzeWithHuggingFace(imageSource, options = {}) {
    try {
      let imageData;

      // Get image data
      if (imageSource.startsWith("data:")) {
        const base64Data = imageSource.split(",")[1];
        imageData = Buffer.from(base64Data, "base64");
      } else if (imageSource.startsWith("http")) {
        const response = await fetch(imageSource);
        imageData = Buffer.from(await response.arrayBuffer());
      } else {
        imageData = await fs.readFile(imageSource);
      }

      // Use image-to-text model
      const result = await this.hfClient.imageToText({
        model: options.model || "Salesforce/blip-image-captioning-base",
        data: imageData,
      });

      const caption = result.generated_text || "";

      return {
        altText: this.cleanCaption(caption),
        description: caption,
        isDecorative: false,
        confidence: 0.7,
        source: "huggingface",
      };
    } catch (error) {
      console.error("HuggingFace Vision error:", error);
      return null;
    }
  }

  /**
   * Batch analyze multiple images
   */
  async analyzeImages(images, options = {}) {
    const results = [];
    const concurrency = options.concurrency || 3;

    // Process in batches
    for (let i = 0; i < images.length; i += concurrency) {
      const batch = images.slice(i, i + concurrency);
      const batchResults = await Promise.all(
        batch.map((img) =>
          this.analyzeImage(img.src || img, {
            ...options,
            context: img.context,
          })
        )
      );
      results.push(...batchResults);
    }

    return {
      results,
      summary: this.generateBatchSummary(results),
    };
  }

  /**
   * Generate chart/graph description
   */
  async describeChart(imageSource, options = {}) {
    if (!this.openaiClient) {
      return { error: "OpenAI Vision required for chart description" };
    }

    try {
      const prompt = `This is a chart or graph. Please provide:
1. The type of chart (bar, line, pie, scatter, etc.)
2. What data is being visualized
3. The key trends or insights
4. The axes labels and units if visible
5. A detailed description suitable for a screen reader user

Respond in JSON format:
{
  "chartType": "bar chart",
  "title": "chart title if visible",
  "dataDescription": "what the data represents",
  "trends": ["key trend 1", "key trend 2"],
  "axes": { "x": "label", "y": "label" },
  "accessibleDescription": "full description for screen readers",
  "dataPoints": [{"label": "...", "value": "..."}]
}`;

      const result = await this.analyzeWithOpenAI(imageSource, {
        ...options,
        prompt,
      });

      return result;
    } catch (error) {
      console.error("Chart description error:", error);
      return null;
    }
  }

  /**
   * Check if image is decorative
   */
  async isDecorativeImage(imageSource, options = {}) {
    const type = this.classifyImageType(imageSource);

    if (type === "decorative") {
      return {
        isDecorative: true,
        confidence: 0.9,
        reason: "Filename pattern",
      };
    }

    // Use AI for uncertain cases
    if (this.openaiClient && options.useAI) {
      const result = await this.analyzeImage(imageSource, options);
      return {
        isDecorative: result.isDecorative,
        confidence: result.confidence,
        reason: result.isDecorative
          ? "AI classification"
          : "Contains meaningful content",
      };
    }

    return {
      isDecorative: false,
      confidence: 0.5,
      reason: "Unable to determine",
    };
  }

  /**
   * Classify image type from source
   */
  classifyImageType(imageSource) {
    const source = imageSource.toLowerCase();

    for (const [type, patterns] of Object.entries(this.imagePatterns)) {
      if (patterns.some((pattern) => pattern.test(source))) {
        return type;
      }
    }

    return "informative";
  }

  /**
   * Generate fallback alt text from filename
   */
  generateFallbackAltText(imageSource, imageType) {
    // Extract filename
    const filename = path.basename(imageSource, path.extname(imageSource));

    // Clean up filename
    const cleaned = filename
      .replace(/[-_]/g, " ")
      .replace(/\d+/g, "")
      .replace(/\s+/g, " ")
      .trim();

    let altText = "";
    switch (imageType) {
      case "icon":
        altText = cleaned ? `${cleaned} icon` : "Icon";
        break;
      case "chart":
        altText = cleaned
          ? `Chart: ${cleaned}`
          : "Chart or graph (description needed)";
        break;
      case "photo":
        altText = cleaned
          ? `Photo of ${cleaned}`
          : "Photo (description needed)";
        break;
      default:
        altText = cleaned || "Image (description needed)";
    }

    return {
      altText,
      description: `Generated from filename: ${filename}`,
      isDecorative: false,
      confidence: 0.3,
      needsReview: true,
      source: "filename-extraction",
    };
  }

  /**
   * Clean AI-generated caption
   */
  cleanCaption(caption) {
    return caption
      .replace(/^(a |an |the )/i, "")
      .replace(/\.$/, "")
      .substring(0, 125);
  }

  /**
   * Parse JSON response from AI
   */
  parseJsonResponse(content) {
    try {
      // Try to find JSON in response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      // If no JSON, return the content as alt text
      return { altText: content.substring(0, 125) };
    } catch (error) {
      return { altText: content.substring(0, 125) };
    }
  }

  /**
   * Get MIME type from file extension
   */
  getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      ".jpg": "image/jpeg",
      ".jpeg": "image/jpeg",
      ".png": "image/png",
      ".gif": "image/gif",
      ".webp": "image/webp",
      ".svg": "image/svg+xml",
    };
    return mimeTypes[ext] || "image/jpeg";
  }

  /**
   * Generate cache key for image
   */
  getCacheKey(imageSource) {
    if (imageSource.startsWith("data:")) {
      return crypto
        .createHash("md5")
        .update(imageSource.substring(0, 1000))
        .digest("hex");
    }
    return crypto.createHash("md5").update(imageSource).digest("hex");
  }

  /**
   * Check cache for existing result
   */
  async checkCache(cacheKey) {
    // Check memory cache
    if (this.imageCache.has(cacheKey)) {
      return this.imageCache.get(cacheKey);
    }

    // Check file cache
    try {
      const cachePath = path.join(this.cacheDir, `${cacheKey}.json`);
      const data = await fs.readFile(cachePath, "utf8");
      const result = JSON.parse(data);

      // Add to memory cache
      this.imageCache.set(cacheKey, result);
      return result;
    } catch (error) {
      return null;
    }
  }

  /**
   * Cache analysis result
   */
  async cacheResult(cacheKey, result) {
    // Memory cache with size limit
    if (this.imageCache.size >= this.cacheMaxSize) {
      const firstKey = this.imageCache.keys().next().value;
      this.imageCache.delete(firstKey);
    }
    this.imageCache.set(cacheKey, result);

    // File cache
    try {
      const cachePath = path.join(this.cacheDir, `${cacheKey}.json`);
      await fs.writeFile(
        cachePath,
        JSON.stringify({
          ...result,
          cachedAt: new Date().toISOString(),
        })
      );
    } catch (error) {
      // Ignore file cache errors
    }
  }

  /**
   * Generate batch summary
   */
  generateBatchSummary(results) {
    return {
      total: results.length,
      analyzed: results.filter((r) => r.altText).length,
      decorative: results.filter((r) => r.isDecorative).length,
      charts: results.filter((r) => r.isChart).length,
      needsReview: results.filter((r) => r.needsReview).length,
      bySource: {
        "openai-vision": results.filter((r) => r.source === "openai-vision")
          .length,
        huggingface: results.filter((r) => r.source === "huggingface").length,
        "pattern-match": results.filter((r) => r.source === "pattern-match")
          .length,
        "filename-extraction": results.filter(
          (r) => r.source === "filename-extraction"
        ).length,
      },
    };
  }

  /**
   * Clear cache
   */
  async clearCache() {
    this.imageCache.clear();
    try {
      const files = await fs.readdir(this.cacheDir);
      await Promise.all(
        files.map((file) => fs.unlink(path.join(this.cacheDir, file)))
      );
    } catch (error) {
      // Ignore errors
    }
  }
}

module.exports = new VisionService();
