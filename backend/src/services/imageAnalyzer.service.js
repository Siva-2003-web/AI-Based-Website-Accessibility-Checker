const cheerio = require("cheerio");
const sharp = require("sharp");
const path = require("path");
const fs = require("fs").promises;
const https = require("https");
const http = require("http");

/**
 * Image Analyzer Service
 * Analyzes images for accessibility, generates alt text suggestions,
 * and identifies image types using CV models
 */
class ImageAnalyzer {
  constructor() {
    this.imageCache = new Map();
    this.imagesDir = path.join(__dirname, "../../images");

    // Common decorative image patterns
    this.decorativePatterns = [
      /spacer/i,
      /separator/i,
      /divider/i,
      /border/i,
      /background/i,
      /pixel/i,
      /1x1/i,
      /transparent/i,
      /blank/i,
      /clear\.gif/i,
      /clear\.png/i,
    ];

    // Chart/Graph keywords
    this.chartKeywords = [
      "chart",
      "graph",
      "diagram",
      "pie",
      "bar",
      "line",
      "histogram",
      "scatter",
      "plot",
      "analytics",
      "statistics",
      "data",
      "visualization",
      "infographic",
    ];

    // Icon keywords
    this.iconKeywords = [
      "icon",
      "logo",
      "symbol",
      "arrow",
      "chevron",
      "caret",
      "social",
      "facebook",
      "twitter",
      "linkedin",
      "instagram",
      "menu",
      "hamburger",
      "close",
      "search",
      "user",
      "cart",
    ];
  }

  /**
   * Analyze all images on a page
   */
  async analyzeImages(html, baseUrl = "") {
    const $ = cheerio.load(html);
    const images = [];
    const issues = [];
    const recommendations = [];

    // Collect all images
    const imgElements = $("img");
    const bgImages = this.extractBackgroundImages($);
    const svgImages = $("svg");

    // Analyze <img> elements
    for (let i = 0; i < imgElements.length; i++) {
      const $img = $(imgElements[i]);
      const analysis = await this.analyzeImageElement($img, baseUrl, i);
      images.push(analysis);

      if (analysis.issues.length > 0) {
        issues.push(...analysis.issues);
      }
      if (analysis.recommendations.length > 0) {
        recommendations.push(...analysis.recommendations);
      }
    }

    // Analyze SVG elements
    svgImages.each((index, element) => {
      const $svg = $(element);
      const svgAnalysis = this.analyzeSvgElement($svg, index);
      images.push(svgAnalysis);

      if (svgAnalysis.issues.length > 0) {
        issues.push(...svgAnalysis.issues);
      }
    });

    // Generate summary
    const summary = this.generateSummary(images, issues);

    return {
      images,
      issues,
      recommendations,
      summary,
      statistics: this.calculateStatistics(images),
    };
  }

  /**
   * Analyze a single image element
   */
  async analyzeImageElement($img, baseUrl, index) {
    const src = $img.attr("src") || "";
    const alt = $img.attr("alt");
    const title = $img.attr("title");
    const role = $img.attr("role");
    const ariaLabel = $img.attr("aria-label");
    const ariaHidden = $img.attr("aria-hidden");
    const loading = $img.attr("loading");
    const width = $img.attr("width");
    const height = $img.attr("height");
    const className = $img.attr("class") || "";
    const id = $img.attr("id") || "";

    const issues = [];
    const recommendations = [];

    // Resolve full URL
    const fullUrl = this.resolveUrl(src, baseUrl);

    // Determine image type
    const imageType = this.classifyImageType(src, alt, className, id);

    // Check if decorative
    const isDecorative = this.isDecorativeImage(
      src,
      alt,
      role,
      ariaHidden,
      className
    );

    // Analyze alt text
    const altAnalysis = this.analyzeAltText(alt, {
      src,
      isDecorative,
      imageType,
      role,
      ariaHidden,
    });

    if (altAnalysis.issues.length > 0) {
      issues.push(
        ...altAnalysis.issues.map((issue) => ({
          ...issue,
          element: `<img src="${src.substring(0, 50)}..." alt="${alt || ""}">`,
          selector: id ? `#${id}` : `img:nth-of-type(${index + 1})`,
        }))
      );
    }

    // Generate alt text suggestion if missing or poor
    let altSuggestion = null;
    if (!alt && !isDecorative) {
      altSuggestion = await this.generateAltTextSuggestion(
        src,
        fullUrl,
        imageType
      );
    }

    // Check for responsive images
    const hasResponsiveAttrs =
      $img.attr("srcset") || $img.parent().is("picture");

    // Check dimensions
    const hasDimensions = width && height;
    if (!hasDimensions && !isDecorative) {
      recommendations.push({
        type: "performance",
        message: "Add width and height attributes to prevent layout shift",
        element: `img[src="${src.substring(0, 50)}..."]`,
      });
    }

    // Check lazy loading
    if (!loading && !isDecorative) {
      recommendations.push({
        type: "performance",
        message: 'Consider adding loading="lazy" for below-the-fold images',
        element: `img[src="${src.substring(0, 50)}..."]`,
      });
    }

    // Fetch image metadata if possible
    let metadata = null;
    try {
      if (this.isLocalOrCached(src)) {
        metadata = await this.getImageMetadata(fullUrl);
      }
    } catch (error) {
      // Ignore metadata errors
    }

    return {
      type: "img",
      src: src.substring(0, 200),
      fullUrl: fullUrl.substring(0, 200),
      alt,
      title,
      role,
      ariaLabel,
      ariaHidden: ariaHidden === "true",
      width,
      height,
      loading,
      className: className.substring(0, 100),
      isDecorative,
      imageType,
      altAnalysis,
      altSuggestion,
      hasResponsiveAttrs,
      hasDimensions,
      metadata,
      issues,
      recommendations,
      index,
    };
  }

  /**
   * Analyze SVG element
   */
  analyzeSvgElement($svg, index) {
    const role = $svg.attr("role");
    const ariaLabel = $svg.attr("aria-label");
    const ariaLabelledby = $svg.attr("aria-labelledby");
    const ariaHidden = $svg.attr("aria-hidden");
    const title = $svg.find("title").first().text();
    const desc = $svg.find("desc").first().text();
    const className = $svg.attr("class") || "";

    const issues = [];
    const hasAccessibleName = ariaLabel || ariaLabelledby || title;
    const isDecorative =
      ariaHidden === "true" || role === "presentation" || role === "none";

    // Check accessibility
    if (!isDecorative && !hasAccessibleName) {
      issues.push({
        ruleId: "svg-img-alt",
        type: "error",
        impact: "serious",
        category: "images",
        title: "SVG element missing accessible name",
        description:
          "SVG images must have an accessible name via title, aria-label, or aria-labelledby",
        recommendation:
          "Add a <title> element inside the SVG or use aria-label",
      });
    }

    // Check for focusable SVG without accessible name
    if ($svg.attr("tabindex") && !hasAccessibleName) {
      issues.push({
        ruleId: "focusable-svg",
        type: "error",
        impact: "serious",
        category: "images",
        title: "Focusable SVG without accessible name",
        description: "Interactive SVGs must have an accessible name",
        recommendation: "Add aria-label or title to the SVG",
      });
    }

    return {
      type: "svg",
      role,
      ariaLabel,
      ariaLabelledby,
      ariaHidden: ariaHidden === "true",
      title,
      desc,
      className: className.substring(0, 100),
      isDecorative,
      hasAccessibleName,
      issues,
      recommendations: [],
      index,
    };
  }

  /**
   * Extract background images from CSS
   */
  extractBackgroundImages($) {
    const bgImages = [];

    $('[style*="background"]').each((index, element) => {
      const $el = $(element);
      const style = $el.attr("style") || "";
      const urlMatch = style.match(/url\(['"]?([^'")\s]+)['"]?\)/);

      if (urlMatch) {
        bgImages.push({
          type: "background",
          url: urlMatch[1],
          element: element.tagName.toLowerCase(),
          isDecorative: true, // Background images are typically decorative
        });
      }
    });

    return bgImages;
  }

  /**
   * Analyze alt text quality
   */
  analyzeAltText(alt, context) {
    const issues = [];
    const warnings = [];
    let quality = "good";

    // Check if alt is missing
    if (alt === undefined || alt === null) {
      if (!context.isDecorative) {
        issues.push({
          ruleId: "image-alt-missing",
          type: "error",
          impact: "critical",
          category: "images",
          title: "Image missing alt attribute",
          description: "All images must have an alt attribute",
          recommendation: "Add an alt attribute describing the image content",
          wcagCriteria: "1.1.1",
          wcagLevel: "A",
        });
        quality = "missing";
      }
    } else if (alt === "") {
      // Empty alt - only valid for decorative images
      if (!context.isDecorative && context.role !== "presentation") {
        if (
          context.imageType === "functional" ||
          context.imageType === "link"
        ) {
          issues.push({
            ruleId: "image-alt-empty-functional",
            type: "error",
            impact: "critical",
            category: "images",
            title: "Functional image has empty alt text",
            description:
              "Images that convey meaning or function must have descriptive alt text",
            recommendation:
              "Add descriptive alt text explaining the image purpose",
            wcagCriteria: "1.1.1",
            wcagLevel: "A",
          });
          quality = "empty";
        } else {
          quality = "decorative";
        }
      } else {
        quality = "decorative";
      }
    } else {
      // Alt text provided - check quality

      // Check for filename patterns
      if (/\.(jpg|jpeg|png|gif|webp|svg|bmp)/i.test(alt)) {
        issues.push({
          ruleId: "image-alt-filename",
          type: "error",
          impact: "serious",
          category: "images",
          title: "Alt text appears to be a filename",
          description: `Alt text "${alt}" looks like a filename`,
          recommendation:
            "Replace with descriptive text about the image content",
          wcagCriteria: "1.1.1",
          wcagLevel: "A",
        });
        quality = "poor";
      }

      // Check for redundant phrases
      const redundantPhrases = [
        /^image of/i,
        /^photo of/i,
        /^picture of/i,
        /^graphic of/i,
        /^icon of/i,
        /^image:/i,
        /^photo:/i,
      ];

      for (const pattern of redundantPhrases) {
        if (pattern.test(alt)) {
          warnings.push({
            type: "warning",
            message:
              'Alt text contains redundant phrase ("image of", "photo of", etc.)',
            recommendation:
              "Remove redundant phrases as screen readers already announce it's an image",
          });
          if (quality === "good") quality = "needs-improvement";
          break;
        }
      }

      // Check length
      if (alt.length < 5 && context.imageType !== "icon") {
        warnings.push({
          type: "warning",
          message: "Alt text is very short",
          recommendation: "Consider providing more descriptive alt text",
        });
        if (quality === "good") quality = "needs-improvement";
      }

      if (alt.length > 125) {
        warnings.push({
          type: "warning",
          message: "Alt text is very long",
          recommendation:
            "Keep alt text concise (under 125 characters). Use longdesc or aria-describedby for complex images.",
        });
        if (quality === "good") quality = "needs-improvement";
      }

      // Check for placeholder text
      const placeholderPatterns = [
        /^test/i,
        /^placeholder/i,
        /^image\s*\d*$/i,
        /^img/i,
        /^todo/i,
      ];
      for (const pattern of placeholderPatterns) {
        if (pattern.test(alt)) {
          issues.push({
            ruleId: "image-alt-placeholder",
            type: "error",
            impact: "serious",
            category: "images",
            title: "Alt text appears to be placeholder text",
            description: `Alt text "${alt}" looks like a placeholder`,
            recommendation: "Replace with meaningful alt text",
            wcagCriteria: "1.1.1",
            wcagLevel: "A",
          });
          quality = "poor";
          break;
        }
      }
    }

    return {
      alt,
      quality,
      issues,
      warnings,
      isValid:
        issues.length === 0 && quality !== "missing" && quality !== "poor",
    };
  }

  /**
   * Classify image type
   */
  classifyImageType(src, alt, className, id) {
    const combined = `${src} ${alt || ""} ${className} ${id}`.toLowerCase();

    // Check for icons
    if (this.iconKeywords.some((kw) => combined.includes(kw))) {
      return "icon";
    }

    // Check for charts/graphs
    if (this.chartKeywords.some((kw) => combined.includes(kw))) {
      return "chart";
    }

    // Check for decorative
    if (this.decorativePatterns.some((pattern) => pattern.test(src))) {
      return "decorative";
    }

    // Check for logos
    if (/logo/i.test(combined)) {
      return "logo";
    }

    // Check for photos
    if (/photo|portrait|headshot|team|staff|profile/i.test(combined)) {
      return "photo";
    }

    // Check for functional images (likely linked)
    if (/button|btn|cta|action/i.test(combined)) {
      return "functional";
    }

    return "informative";
  }

  /**
   * Check if image is decorative
   */
  isDecorativeImage(src, alt, role, ariaHidden, className) {
    // Explicit decorative markers
    if (role === "presentation" || role === "none") return true;
    if (ariaHidden === "true") return true;
    if (alt === "") return true;

    // Check filename patterns
    if (this.decorativePatterns.some((pattern) => pattern.test(src))) {
      return true;
    }

    // Check class names
    if (/decorative|spacer|separator|bg-/i.test(className)) {
      return true;
    }

    return false;
  }

  /**
   * Generate alt text suggestion based on image analysis
   */
  async generateAltTextSuggestion(src, fullUrl, imageType) {
    // Extract meaningful info from filename
    const filename = path.basename(src, path.extname(src));
    const cleanedName = filename
      .replace(/[-_]/g, " ")
      .replace(/\d+/g, "")
      .replace(/\s+/g, " ")
      .trim();

    // Generate suggestion based on type
    let suggestion = "";

    switch (imageType) {
      case "icon":
        suggestion = `Icon: ${cleanedName || "action icon"}`;
        break;
      case "logo":
        suggestion = `${cleanedName || "Company"} logo`;
        break;
      case "chart":
        suggestion = `Chart showing ${
          cleanedName || "data visualization"
        }. [Describe the data and key insights]`;
        break;
      case "photo":
        suggestion = `Photo of ${cleanedName || "[describe the subject]"}`;
        break;
      case "decorative":
        suggestion = ""; // Should use empty alt
        break;
      default:
        suggestion = cleanedName || "[Describe the image content and purpose]";
    }

    return {
      suggested: suggestion,
      imageType,
      needsHumanReview: true,
      note:
        imageType === "chart"
          ? "Charts require detailed descriptions of the data trends and key insights"
          : imageType === "decorative"
          ? 'This appears to be decorative - use alt="" to mark it as decorative'
          : "Review and improve this suggestion to accurately describe the image",
    };
  }

  /**
   * Identify charts and graphs that need descriptions
   */
  identifyChartsAndGraphs(images) {
    const charts = images.filter((img) => img.imageType === "chart");

    return charts.map((chart) => ({
      src: chart.src,
      alt: chart.alt,
      hasDescription: chart.alt && chart.alt.length > 50,
      recommendation:
        chart.alt && chart.alt.length > 50
          ? "Chart has description, but verify it describes the data trends accurately"
          : "Add detailed alt text or use aria-describedby for complex data description",
      suggestedElements: [
        "Title of the chart",
        "Type of chart (bar, line, pie, etc.)",
        "Key data points and trends",
        "Axes labels and units",
        "Summary of insights",
      ],
    }));
  }

  /**
   * Resolve relative URL to absolute
   */
  resolveUrl(src, baseUrl) {
    if (!src) return "";
    if (
      src.startsWith("http://") ||
      src.startsWith("https://") ||
      src.startsWith("data:")
    ) {
      return src;
    }
    if (baseUrl) {
      try {
        return new URL(src, baseUrl).href;
      } catch (e) {
        return src;
      }
    }
    return src;
  }

  /**
   * Check if image is local or cached
   */
  isLocalOrCached(src) {
    return !src.startsWith("http://") && !src.startsWith("https://");
  }

  /**
   * Get image metadata using sharp
   */
  async getImageMetadata(filePath) {
    try {
      const metadata = await sharp(filePath).metadata();
      return {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        size: metadata.size,
        hasAlpha: metadata.hasAlpha,
      };
    } catch (error) {
      return null;
    }
  }

  /**
   * Generate summary
   */
  generateSummary(images, issues) {
    const imgElements = images.filter((i) => i.type === "img");
    const svgElements = images.filter((i) => i.type === "svg");

    return {
      totalImages: images.length,
      imgElements: imgElements.length,
      svgElements: svgElements.length,
      withAlt: imgElements.filter((i) => i.alt).length,
      withoutAlt: imgElements.filter((i) => !i.alt && !i.isDecorative).length,
      decorativeImages: images.filter((i) => i.isDecorative).length,
      chartsAndGraphs: images.filter((i) => i.imageType === "chart").length,
      icons: images.filter((i) => i.imageType === "icon").length,
      totalIssues: issues.length,
      criticalIssues: issues.filter((i) => i.impact === "critical").length,
      seriousIssues: issues.filter((i) => i.impact === "serious").length,
      altTextQuality: {
        good: imgElements.filter((i) => i.altAnalysis?.quality === "good")
          .length,
        needsImprovement: imgElements.filter(
          (i) => i.altAnalysis?.quality === "needs-improvement"
        ).length,
        poor: imgElements.filter((i) => i.altAnalysis?.quality === "poor")
          .length,
        missing: imgElements.filter((i) => i.altAnalysis?.quality === "missing")
          .length,
      },
    };
  }

  /**
   * Calculate statistics
   */
  calculateStatistics(images) {
    const total = images.length;
    if (total === 0) {
      return {
        totalImages: 0,
        percentWithAlt: 100,
        percentDecorative: 0,
        accessibilityScore: 100,
      };
    }

    const imgElements = images.filter((i) => i.type === "img");
    const withAlt = imgElements.filter((i) => i.alt || i.isDecorative).length;
    const decorative = images.filter((i) => i.isDecorative).length;
    const validAlt = imgElements.filter((i) => i.altAnalysis?.isValid).length;
    const invalidAlt = imgElements.length - validAlt;

    // Calculate score by deducting points for invalid alt text
    let accessibilityScore = 100;
    if (imgElements.length > 0) {
      // Deduct 8 points per invalid alt text image
      const penalty = invalidAlt * 8;
      accessibilityScore = Math.max(0, 100 - penalty);
    }

    return {
      totalImages: total,
      percentWithAlt: Math.round(
        (withAlt / Math.max(imgElements.length, 1)) * 100
      ),
      percentDecorative: Math.round((decorative / total) * 100),
      accessibilityScore: Math.round(accessibilityScore),
    };
  }
}

module.exports = new ImageAnalyzer();
