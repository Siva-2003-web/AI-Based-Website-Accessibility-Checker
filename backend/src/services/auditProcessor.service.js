const jobQueue = require("./jobQueue.service");
const websiteFetcher = require("./websiteFetcher.service");
const htmlStructureAnalyzer = require("./htmlStructureAnalyzer.service");
const axeAccessibility = require("./axeAccessibility.service");
const imageAnalyzer = require("./imageAnalyzer.service");
const textContentAnalyzer = require("./textContentAnalyzer.service");
const colorContrastAnalyzer = require("./colorContrastAnalyzer.service");
const keyboardNavigationAnalyzer = require("./keyboardNavigationAnalyzer.service");
const ariaValidator = require("./ariaValidator.service");
const wcagRulesEngine = require("./wcagRulesEngine.service");
const { AuditResult } = require("../models");

/**
 * Enhanced Audit Processor Service
 * Handles the complete audit workflow with all advanced analyzers
 */
class AuditProcessor {
  constructor() {
    this.setupJobProcessing();
  }

  /**
   * Setup job processing listeners
   */
  setupJobProcessing() {
    jobQueue.on("job:process", async (job) => {
      try {
        await this.processAuditJob(job);
      } catch (error) {
        console.error("Job processing error:", error);
        jobQueue.failJob(job.id, error);
      }
    });
  }

  /**
   * Submit a new audit job
   */
  async submitAudit(data) {
    const {
      url,
      htmlContent,
      auditType = "accessibility",
      options = {},
    } = data;

    // Create job in queue
    const job = jobQueue.createJob("audit", {
      url,
      htmlContent,
      auditType,
      options,
    });

    // Create audit record in database
    const audit = await AuditResult.create({
      auditId: job.id,
      url: url || "uploaded-file",
      auditType,
      status: "pending",
    });

    return {
      jobId: job.id,
      auditId: audit.auditId,
      status: job.status,
      message: "Audit job submitted successfully",
    };
  }

  /**
   * Process an audit job with all analyzers
   */
  async processAuditJob(job) {
    const { url, htmlContent, auditType, options } = job.data;

    try {
      // Update database status
      await AuditResult.findOneAndUpdate(
        { auditId: job.id },
        { status: "running", startedAt: new Date() }
      );

      // Step 1: Fetch website content (0-20%)
      jobQueue.updateJobStep(job.id, "fetching", "running", 0);
      jobQueue.updateJobProgress(job.id, 5, "fetching", 10);

      let websiteData;
      let html;

      if (htmlContent) {
        websiteData = await websiteFetcher.parseHtmlFile(htmlContent, url);
        html = htmlContent;
      } else {
        websiteData = await websiteFetcher.fetchForAccessibilityAudit(
          url,
          options
        );
        html = websiteData.html;
      }

      jobQueue.updateJobProgress(job.id, 20, "fetching", 100);

      // Step 2: Run all analyzers (20-75%)
      jobQueue.updateJobStep(job.id, "analyzing", "running", 0);
      jobQueue.updateJobProgress(job.id, 25, "analyzing", 5);

      // Run analyzers in parallel batches for efficiency
      // Batch 1: HTML-based analyzers (don't need browser)
      const [
        htmlAnalysis,
        imageAnalysis,
        textAnalysis,
        ariaAnalysis,
        wcagAnalysis,
      ] = await Promise.all([
        this.runHtmlAnalysis(html),
        this.runImageAnalysis(html, url),
        this.runTextAnalysis(html),
        this.runAriaAnalysis(html),
        this.runWcagAnalysis(html),
      ]);

      jobQueue.updateJobProgress(job.id, 40, "analyzing", 30);

      // Batch 2: Browser-based analyzers
      const [axeAnalysis, colorAnalysis, keyboardAnalysis] = await Promise.all([
        this.runAxeAnalysis(url, htmlContent),
        this.runColorAnalysis(url, htmlContent),
        this.runKeyboardAnalysis(url, htmlContent),
      ]);

      jobQueue.updateJobProgress(job.id, 65, "analyzing", 75);

      // Log analyzer results for debugging
      console.log("Analyzer results summary:", {
        axe: {
          violations: axeAnalysis?.violations?.length || 0,
          failed: axeAnalysis?.failed,
        },
        image: {
          issues: imageAnalysis?.issues?.length || 0,
          failed: imageAnalysis?.failed,
        },
        color: {
          issues: colorAnalysis?.issues?.length || 0,
          failed: colorAnalysis?.failed,
        },
        keyboard: {
          issues: keyboardAnalysis?.issues?.length || 0,
          failed: keyboardAnalysis?.failed,
        },
        aria: {
          issues: ariaAnalysis?.issues?.length || 0,
          failed: ariaAnalysis?.failed,
        },
        html: { issues: htmlAnalysis?.issues?.length || 0 },
        text: {
          issues: textAnalysis?.issues?.length || 0,
          failed: textAnalysis?.failed,
        },
      });

      // Collect any analysis warnings from analyzers
      const analysisWarnings = [
        axeAnalysis?.warning,
        imageAnalysis?.warning,
        textAnalysis?.warning,
        colorAnalysis?.warning,
        keyboardAnalysis?.warning,
        ariaAnalysis?.warning,
      ].filter(Boolean);

      // Merge all issues from all analyzers
      const allIssues = this.mergeAllIssues({
        htmlAnalysis,
        axeAnalysis,
        imageAnalysis,
        textAnalysis,
        colorAnalysis,
        keyboardAnalysis,
        ariaAnalysis,
        wcagAnalysis,
      });

      jobQueue.updateJobProgress(job.id, 75, "analyzing", 100);
      jobQueue.updateJobStep(job.id, "analyzing", "completed", 100);

      console.log("Merged issues count:", allIssues.length);

      // Step 3: Calculate comprehensive scores (75-90%)
      jobQueue.updateJobStep(job.id, "scoring", "running", 0);
      jobQueue.updateJobProgress(job.id, 80, "scoring", 50);

      const scores = this.calculateComprehensiveScores({
        htmlAnalysis,
        axeAnalysis,
        imageAnalysis,
        textAnalysis,
        colorAnalysis,
        keyboardAnalysis,
        ariaAnalysis,
        wcagAnalysis,
        websiteData,
      });

      console.log("Calculated scores:", scores);

      jobQueue.updateJobProgress(job.id, 90, "scoring", 100);
      jobQueue.updateJobStep(job.id, "scoring", "completed", 100);

      // Step 4: Generate comprehensive report (90-100%)
      jobQueue.updateJobStep(job.id, "generating", "running", 0);
      jobQueue.updateJobProgress(job.id, 92, "generating", 25);

      const result = this.generateComprehensiveResult({
        url,
        websiteData,
        htmlAnalysis,
        axeAnalysis,
        imageAnalysis,
        textAnalysis,
        colorAnalysis,
        keyboardAnalysis,
        ariaAnalysis,
        allIssues,
        scores,
        analysisWarnings,
      });

      jobQueue.updateJobProgress(job.id, 96, "generating", 75);

      // Update database with results
      await AuditResult.findOneAndUpdate(
        { auditId: job.id },
        {
          status: "completed",
          completedAt: new Date(),
          score: result.score,
          issues: result.issues.slice(0, 150), // Limit stored issues
          summary: result.summary,
          pageInfo: result.pageInfo,
        }
      );

      jobQueue.updateJobProgress(job.id, 100, "generating", 100);
      jobQueue.updateJobStep(job.id, "generating", "completed", 100);

      // Complete job
      jobQueue.completeJob(job.id, result);

      return result;
    } catch (error) {
      console.error("Audit processing error:", error);

      // Update database with error
      await AuditResult.findOneAndUpdate(
        { auditId: job.id },
        {
          status: "failed",
          completedAt: new Date(),
          errorMessage: error.message,
        }
      );

      throw error;
    }
  }

  /**
   * Run HTML structure analysis
   */
  async runHtmlAnalysis(html) {
    try {
      return await htmlStructureAnalyzer.analyze(html);
    } catch (error) {
      console.error("HTML analysis error:", error);
      return { issues: [], warnings: [], passed: [], summary: {}, details: {} };
    }
  }

  /**
   * Run axe-core analysis
   */
  async runAxeAnalysis(url, htmlContent) {
    try {
      if (htmlContent) {
        return await axeAccessibility.analyzeHtml(htmlContent);
      } else if (url) {
        return await axeAccessibility.analyzeUrl(url);
      }
      return {
        violations: [],
        passes: [],
        scores: { overall: 60 },
        summary: {},
      };
    } catch (error) {
      console.error("Axe analysis error:", error);
      return {
        violations: [],
        passes: [],
        scores: { overall: 60 },
        summary: {},
        warning: `Axe analysis failed: ${error.message}`,
        failed: true,
      };
    }
  }

  /**
   * Run image analysis
   */
  async runImageAnalysis(html, url) {
    try {
      return await imageAnalyzer.analyzeImages(html, url);
    } catch (error) {
      console.error("Image analysis error:", error);
      return {
        images: [],
        issues: [],
        summary: {},
        statistics: { accessibilityScore: 60 },
        warning: `Image analysis failed: ${error.message}`,
        failed: true,
      };
    }
  }

  /**
   * Run text content analysis
   */
  async runTextAnalysis(html) {
    try {
      return await textContentAnalyzer.analyze(html);
    } catch (error) {
      console.error("Text analysis error:", error);
      return {
        issues: [],
        warnings: [],
        readingLevel: {},
        summary: {},
        warning: `Text analysis failed: ${error.message}`,
        failed: true,
      };
    }
  }

  /**
   * Run color contrast analysis
   */
  async runColorAnalysis(url, htmlContent) {
    try {
      if (htmlContent) {
        return await colorContrastAnalyzer.analyzeHtml(htmlContent);
      } else if (url) {
        return await colorContrastAnalyzer.analyzeUrl(url);
      }
      return { issues: [], warnings: [], passed: [], summary: {}, score: 60 };
    } catch (error) {
      console.error("Color contrast analysis error:", error);
      return {
        issues: [],
        warnings: [],
        passed: [],
        summary: {},
        score: 60,
        warning: `Color contrast analysis failed: ${error.message}`,
        failed: true,
      };
    }
  }

  /**
   * Run keyboard navigation analysis
   */
  async runKeyboardAnalysis(url, htmlContent) {
    try {
      if (htmlContent) {
        return await keyboardNavigationAnalyzer.analyzeHtml(htmlContent);
      } else if (url) {
        return await keyboardNavigationAnalyzer.analyzeUrl(url);
      }
      return { issues: [], warnings: [], summary: {}, score: 60 };
    } catch (error) {
      console.error("Keyboard analysis error:", error);
      return {
        issues: [],
        warnings: [],
        summary: {},
        score: 60,
        warning: `Keyboard analysis failed: ${error.message}`,
        failed: true,
      };
    }
  }

  /**
   * Run ARIA validation
   */
  async runAriaAnalysis(html) {
    try {
      return await ariaValidator.analyze(html);
    } catch (error) {
      console.error("ARIA analysis error:", error);
      return {
        issues: [],
        warnings: [],
        summary: {},
        score: 60,
        warning: `ARIA analysis failed: ${error.message}`,
        failed: true,
      };
    }
  }

  /**
   * Run WCAG rules engine analysis
   */
  async runWcagAnalysis(html) {
    try {
      return await wcagRulesEngine.analyze(html);
    } catch (error) {
      console.error("WCAG analysis error:", error);
      return { issues: [], warnings: [], passed: [], summary: {}, score: 100 };
    }
  }

  /**
   * Merge issues from all analyzers
   */
  mergeAllIssues(analyses) {
    const issues = [];

    // Helper to map impact to severity
    const mapImpactToSeverity = (impact) => {
      const map = {
        critical: "critical",
        serious: "high",
        moderate: "medium",
        minor: "low",
        info: "info",
      };
      return map[impact] || "medium";
    };

    // HTML structure issues
    if (analyses.htmlAnalysis?.issues) {
      analyses.htmlAnalysis.issues.forEach((issue) => {
        issues.push({
          ...issue,
          severity: issue.severity || mapImpactToSeverity(issue.impact),
          source: "html-structure",
          type: issue.type || "error",
        });
      });
    }

    // Axe-core violations
    if (analyses.axeAnalysis?.violations) {
      analyses.axeAnalysis.violations.forEach((violation) => {
        violation.nodes?.forEach((node, index) => {
          issues.push({
            id: `${violation.id}_${index}`,
            ruleId: violation.id,
            type: "error",
            category: this.getAxeCategory(violation),
            title: violation.help,
            description: violation.description,
            impact: violation.impact,
            severity: mapImpactToSeverity(violation.impact),
            element: node.html,
            selector: node.target?.join(" "),
            recommendation: node.failureSummary,
            wcagCriteria: violation.wcagCriteria,
            wcagLevel: violation.wcagLevel,
            helpUrl: violation.helpUrl,
            source: "axe-core",
          });
        });
      });
    }

    // Image issues
    if (analyses.imageAnalysis?.issues) {
      analyses.imageAnalysis.issues.forEach((issue) => {
        issues.push({
          ...issue,
          severity: issue.severity || mapImpactToSeverity(issue.impact),
          source: "image-analyzer",
          type: issue.type || "error",
        });
      });
    }

    // Text content issues
    if (analyses.textAnalysis?.issues) {
      analyses.textAnalysis.issues.forEach((issue) => {
        issues.push({
          ...issue,
          severity: issue.severity || mapImpactToSeverity(issue.impact),
          source: "text-analyzer",
          type: issue.type || "error",
        });
      });
    }

    // Color contrast issues
    if (analyses.colorAnalysis?.issues) {
      analyses.colorAnalysis.issues.forEach((issue) => {
        issues.push({
          ...issue,
          severity: issue.severity || mapImpactToSeverity(issue.impact),
          source: "color-contrast",
          type: issue.type || "error",
        });
      });
    }

    // Keyboard navigation issues
    if (analyses.keyboardAnalysis?.issues) {
      analyses.keyboardAnalysis.issues.forEach((issue) => {
        issues.push({
          ...issue,
          severity: issue.severity || mapImpactToSeverity(issue.impact),
          source: "keyboard-navigation",
          type: issue.type || "error",
        });
      });
    }

    // ARIA issues
    if (analyses.ariaAnalysis?.issues) {
      analyses.ariaAnalysis.issues.forEach((issue) => {
        issues.push({
          ...issue,
          severity: issue.severity || mapImpactToSeverity(issue.impact),
          source: "aria-validator",
          type: issue.type || "error",
        });
      });
    }

    // WCAG rules engine issues
    if (analyses.wcagAnalysis?.issues) {
      analyses.wcagAnalysis.issues.forEach((issue) => {
        issues.push({
          ...issue,
          severity: issue.severity || mapImpactToSeverity(issue.impact),
          source: "wcag-rules-engine",
          type: issue.type || "error",
        });
      });
    }

    // Sort by impact
    const impactOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
    issues.sort(
      (a, b) => (impactOrder[a.impact] || 4) - (impactOrder[b.impact] || 4)
    );

    // Remove duplicates and ensure unique IDs
    const seen = new Set();
    return issues
      .filter((issue) => {
        const key = `${issue.ruleId}_${
          issue.selector || issue.element?.substring(0, 50)
        }`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map((issue, index) => ({
        ...issue,
        id:
          issue.id ||
          `wcag-${issue.wcagCriteria || "unknown"}-${Date.now()}-${Math.random()
            .toString(36)
            .substr(2, 9)}-${index}`,
      }));
  }

  /**
   * Get category from axe violation
   */
  getAxeCategory(violation) {
    if (violation.tags) {
      if (
        violation.tags.some(
          (t) => t.includes("cat.color") || t.includes("cat.sensory")
        )
      )
        return "perceivable";
      if (
        violation.tags.some(
          (t) =>
            t.includes("cat.keyboard") ||
            t.includes("cat.time") ||
            t.includes("cat.navigation")
        )
      )
        return "operable";
      if (
        violation.tags.some(
          (t) => t.includes("cat.language") || t.includes("cat.predictable")
        )
      )
        return "understandable";
      if (
        violation.tags.some(
          (t) => t.includes("cat.parsing") || t.includes("cat.aria")
        )
      )
        return "robust";
    }
    return "accessibility";
  }

  /**
   * Calculate comprehensive scores from all analyzers
   */
  calculateComprehensiveScores(analyses) {
    const {
      htmlAnalysis,
      axeAnalysis,
      imageAnalysis,
      textAnalysis,
      colorAnalysis,
      keyboardAnalysis,
      ariaAnalysis,
      websiteData,
    } = analyses;

    // Individual scores
    const axeScore = axeAnalysis?.scores?.overall ?? 60;
    const htmlScore = this.calculateHtmlScore(htmlAnalysis);
    const imageScore = imageAnalysis?.statistics?.accessibilityScore ?? 60;
    const textScore = this.calculateTextScore(textAnalysis);
    const colorScore = colorAnalysis?.score ?? 60;
    const keyboardScore = keyboardAnalysis?.score ?? 60;
    const ariaScore = ariaAnalysis?.score ?? 60;

    // Weighted accessibility score
    const accessibilityScore = Math.round(
      axeScore * 0.3 + // Axe-core: 30%
        htmlScore * 0.15 + // HTML structure: 15%
        imageScore * 0.1 + // Images: 10%
        colorScore * 0.15 + // Color contrast: 15%
        keyboardScore * 0.15 + // Keyboard: 15%
        ariaScore * 0.15 // ARIA: 15%
    );

    // Other scores
    const performanceScore = this.calculatePerformanceScore(websiteData);
    const readabilityScore = Math.round((textScore + htmlScore) / 2);
    const bestPracticesScore = this.calculateBestPracticesScore(analyses);
    const seoScore = this.calculateSeoScore(
      htmlAnalysis,
      textAnalysis,
      websiteData
    );

    // Overall score
    const overallScore = Math.round(
      accessibilityScore * 0.4 +
        performanceScore * 0.15 +
        readabilityScore * 0.15 +
        bestPracticesScore * 0.15 +
        seoScore * 0.15
    );

    return {
      overall: overallScore,
      accessibility: accessibilityScore,
      performance: performanceScore,
      readability: readabilityScore,
      bestPractices: bestPracticesScore,
      seo: seoScore,
      details: {
        axeScore,
        htmlScore,
        imageScore,
        textScore,
        colorScore,
        keyboardScore,
        ariaScore,
        wcagCompliance: axeAnalysis?.scores?.byLevel || {},
      },
    };
  }

  /**
   * Calculate HTML structure score
   */
  calculateHtmlScore(htmlAnalysis) {
    if (!htmlAnalysis?.summary) return 100;

    let score = 100;
    const summary = htmlAnalysis.summary;

    // More reasonable penalties
    score -= (summary.criticalIssues || 0) * 8;
    score -= (summary.seriousIssues || 0) * 5;
    score -= (summary.moderateIssues || 0) * 3;
    score -= (summary.minorIssues || 0) * 1;
    score += Math.min(5, htmlAnalysis.passed?.length || 0);

    return Math.max(0, Math.min(100, Math.round(score)));
  }

  /**
   * Calculate text content score
   */
  calculateTextScore(textAnalysis) {
    if (!textAnalysis) return 100;

    let score = 100;

    // Deduct for reading level
    if (textAnalysis.readingLevel?.difficulty === "very-difficult") score -= 20;
    else if (textAnalysis.readingLevel?.difficulty === "difficult") score -= 10;

    // Deduct for issues
    score -= (textAnalysis.issues?.length || 0) * 5;
    score -= (textAnalysis.warnings?.length || 0) * 2;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate performance score
   */
  calculatePerformanceScore(websiteData) {
    let score = 100;

    if (websiteData?.performance) {
      const loadTime = websiteData.performance.loadTime || 0;
      if (loadTime > 5000) score -= 30;
      else if (loadTime > 3000) score -= 20;
      else if (loadTime > 2000) score -= 10;
      else if (loadTime > 1000) score -= 5;
    }

    if (websiteData?.errors?.length > 0) {
      score -= Math.min(20, websiteData.errors.length * 5);
    }

    return Math.max(0, score);
  }

  /**
   * Calculate best practices score
   */
  calculateBestPracticesScore(analyses) {
    let score = 100;

    // HTML best practices
    if (analyses.htmlAnalysis?.details) {
      const details = analyses.htmlAnalysis.details;
      if (details.documentStructure && !details.documentStructure.hasViewport)
        score -= 10;
      if (details.semanticHtml?.divSpanRatio > 50) score -= 10;
    }

    // Image best practices
    if (analyses.imageAnalysis?.summary?.withoutAlt > 0) {
      score -= Math.min(20, analyses.imageAnalysis.summary.withoutAlt * 3);
    }

    // ARIA best practices
    if (analyses.ariaAnalysis?.warnings?.length > 0) {
      score -= Math.min(10, analyses.ariaAnalysis.warnings.length * 2);
    }

    return Math.max(0, score);
  }

  /**
   * Calculate SEO score
   */
  calculateSeoScore(htmlAnalysis, textAnalysis, websiteData) {
    let score = 100;

    const details = htmlAnalysis?.details || {};

    // Title checks
    if (!details.documentStructure?.title) score -= 20;
    else if (
      details.documentStructure.titleLength < 30 ||
      details.documentStructure.titleLength > 60
    )
      score -= 5;

    // Language and headings
    if (!details.language?.isValid) score -= 10;
    if (!details.headingHierarchy?.hasH1) score -= 15;

    // Landmarks
    if (details.landmarks && details.landmarks.totalLandmarks < 2) score -= 10;

    // Reading level (affects SEO too)
    if (textAnalysis?.readingLevel?.difficulty === "very-difficult")
      score -= 10;

    return Math.max(0, score);
  }

  /**
   * Generate comprehensive result
   */
  generateComprehensiveResult(data) {
    const {
      url,
      websiteData,
      htmlAnalysis,
      axeAnalysis,
      imageAnalysis,
      textAnalysis,
      colorAnalysis,
      keyboardAnalysis,
      ariaAnalysis,
      allIssues,
      scores,
      analysisWarnings = [],
    } = data;

    // Ensure scores exist with safe defaults
    const safeScores = scores || {
      overall: 50,
      accessibility: 50,
      performance: 50,
      readability: 50,
      bestPractices: 50,
      seo: 50,
      details: {},
    };

    // Summary
    const summary = {
      totalIssues: allIssues.length,
      criticalIssues: allIssues.filter((i) => i.impact === "critical").length,
      seriousIssues: allIssues.filter((i) => i.impact === "serious").length,
      moderateIssues: allIssues.filter((i) => i.impact === "moderate").length,
      minorIssues: allIssues.filter((i) => i.impact === "minor").length,
      passedChecks:
        (axeAnalysis?.passes?.length || 0) +
        (htmlAnalysis?.passed?.length || 0),
      bySource: this.groupBySource(allIssues),
      byCategory: this.categorizeIssues(allIssues),
      byWcagLevel: {
        A: allIssues.filter((i) => i.wcagLevel === "A").length,
        AA: allIssues.filter((i) => i.wcagLevel === "AA").length,
        AAA: allIssues.filter((i) => i.wcagLevel === "AAA").length,
      },
    };

    // Page info
    const pageInfo = {
      title:
        htmlAnalysis?.details?.documentStructure?.title ||
        websiteData?.meta?.title,
      description: websiteData?.meta?.description,
      language: htmlAnalysis?.details?.language?.htmlLang,
      loadTime: websiteData?.performance?.loadTime,
      imagesCount: imageAnalysis?.summary?.totalImages || 0,
      readingLevel: textAnalysis?.readingLevel?.difficulty,
      readingGrade: textAnalysis?.readingLevel?.gradeLevel,
    };

    // WCAG compliance
    const wcagCompliance = {
      levelA: {
        compliant: summary.byWcagLevel.A === 0,
        issues: summary.byWcagLevel.A,
      },
      levelAA: {
        compliant: summary.byWcagLevel.A === 0 && summary.byWcagLevel.AA === 0,
        issues: summary.byWcagLevel.AA,
      },
      levelAAA: {
        compliant:
          summary.byWcagLevel.A === 0 &&
          summary.byWcagLevel.AA === 0 &&
          summary.byWcagLevel.AAA === 0,
        issues: summary.byWcagLevel.AAA,
      },
    };

    // Recommendations
    const recommendations = this.generateRecommendations(allIssues);

    const result = {
      id: `audit_${Date.now()}`,
      url: url || "unknown",
      timestamp: new Date(),
      score: {
        overall: safeScores.overall ?? 50,
        contrast: safeScores.details?.colorScore ?? 50,
        aria: safeScores.details?.ariaScore ?? 50,
        keyboard: safeScores.details?.keyboardScore ?? 50,
        semantic: safeScores.details?.htmlScore ?? 50,
        altText: safeScores.details?.imageScore ?? 50,
      },
      issues: allIssues || [],
      standardsLevel: "wcag21aa",
      auditDepth: "standard",
      totalIssues: (allIssues || []).length,
      issuesBySeverity: {
        critical: (allIssues || []).filter((i) => i.impact === "critical")
          .length,
        high: (allIssues || []).filter((i) => i.impact === "serious").length,
        medium: (allIssues || []).filter((i) => i.impact === "moderate").length,
        low: (allIssues || []).filter((i) => i.impact === "minor").length,
        info: (allIssues || []).filter((i) => i.impact === "info").length,
      },
      issuesByType: {
        contrast: (allIssues || []).filter(
          (i) => i.source === "color-contrast" || i.ruleId === "color-contrast"
        ).length,
        aria: (allIssues || []).filter((i) => i.source === "aria-validator")
          .length,
        keyboard: (allIssues || []).filter(
          (i) => i.source === "keyboard-navigation"
        ).length,
        semantic: (allIssues || []).filter(
          (i) =>
            i.source === "html-structure" ||
            [
              "semantic-html",
              "heading-hierarchy",
              "landmarks",
              "forms",
              "tables",
            ].includes(i.category)
        ).length,
        "alt-text": (allIssues || []).filter(
          (i) =>
            i.source === "image-analyzer" ||
            (typeof i.ruleId === "string" && i.ruleId.includes("alt")) ||
            i.category === "image-alt"
        ).length,
        structure: (allIssues || []).filter((i) =>
          [
            "semantic-html",
            "heading-hierarchy",
            "landmarks",
            "forms",
            "tables",
          ].includes(i.category)
        ).length,
        other: (allIssues || []).filter(
          (i) =>
            !(
              i.source === "color-contrast" ||
              i.ruleId === "color-contrast" ||
              i.source === "aria-validator" ||
              i.source === "keyboard-navigation" ||
              i.source === "html-structure" ||
              i.source === "image-analyzer" ||
              [
                "semantic-html",
                "heading-hierarchy",
                "landmarks",
                "forms",
                "tables",
                "image-alt",
              ].includes(i.category)
            )
        ).length,
      },
      summary,
      recommendations,
      pageInfo,
      wcagCompliance,
      analysisWarnings,
      analysisDetails: {
        htmlStructure: htmlAnalysis?.summary,
        imageAnalysis: imageAnalysis?.summary,
        textAnalysis: textAnalysis?.summary,
        colorContrast: colorAnalysis?.summary,
        keyboardNavigation: keyboardAnalysis?.summary,
        ariaValidation: ariaAnalysis?.summary,
        axeSummary: axeAnalysis?.summary,
      },
      screenshot: websiteData?.screenshot,
    };

    console.log(
      "Generated result with score:",
      JSON.stringify(result.score, null, 2)
    );

    return result;
  }

  /**
   * Group issues by source
   */
  groupBySource(issues) {
    return {
      "axe-core": issues.filter((i) => i.source === "axe-core").length,
      "html-structure": issues.filter((i) => i.source === "html-structure")
        .length,
      "image-analyzer": issues.filter((i) => i.source === "image-analyzer")
        .length,
      "text-analyzer": issues.filter((i) => i.source === "text-analyzer")
        .length,
      "color-contrast": issues.filter((i) => i.source === "color-contrast")
        .length,
      "keyboard-navigation": issues.filter(
        (i) => i.source === "keyboard-navigation"
      ).length,
      "aria-validator": issues.filter((i) => i.source === "aria-validator")
        .length,
    };
  }

  /**
   * Categorize issues by WCAG principle
   */
  categorizeIssues(issues) {
    return {
      perceivable: issues.filter((i) =>
        ["perceivable", "images", "color-contrast"].includes(i.category)
      ).length,
      operable: issues.filter((i) =>
        ["operable", "links", "keyboard", "interactive-elements"].includes(
          i.category
        )
      ).length,
      understandable: issues.filter((i) =>
        ["understandable", "language", "text-content"].includes(i.category)
      ).length,
      robust: issues.filter((i) => ["robust", "aria"].includes(i.category))
        .length,
      structure: issues.filter((i) =>
        [
          "semantic-html",
          "heading-hierarchy",
          "landmarks",
          "forms",
          "tables",
        ].includes(i.category)
      ).length,
    };
  }

  /**
   * Generate recommendations
   */
  generateRecommendations(issues) {
    const recommendations = [];
    const seenRules = new Set();

    const sortedIssues = [...issues].sort((a, b) => {
      const order = { critical: 0, serious: 1, moderate: 2, minor: 3 };
      return (order[a.impact] || 4) - (order[b.impact] || 4);
    });

    sortedIssues.forEach((issue) => {
      if (!seenRules.has(issue.ruleId) && issue.recommendation) {
        recommendations.push({
          priority: issue.impact,
          category: issue.category,
          source: issue.source,
          title: issue.title,
          recommendation: Array.isArray(issue.recommendation)
            ? issue.recommendation[0]
            : issue.recommendation,
          wcagCriteria: issue.wcagCriteria,
          wcagLevel: issue.wcagLevel,
          helpUrl: issue.helpUrl,
          affectedCount: issues.filter((i) => i.ruleId === issue.ruleId).length,
        });
        seenRules.add(issue.ruleId);
      }
    });

    return recommendations.slice(0, 20); // Top 20 recommendations
  }

  /**
   * Get job status
   */
  getJobStatus(jobId) {
    const job = jobQueue.getJob(jobId);
    if (!job) return null;

    return {
      jobId: job.id,
      status: job.status,
      progress: job.progress,
      steps: job.steps,
      estimatedTimeRemaining: job.estimatedTimeRemaining,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
      error: job.error,
    };
  }

  /**
   * Get job results
   */
  async getJobResults(jobId) {
    const job = jobQueue.getJob(jobId);

    console.log("getJobResults called for jobId:", jobId, "job exists:", !!job);

    if (job) {
      console.log(
        "Job found in queue, status:",
        job.status,
        "has result:",
        !!job.result
      );
      // Job is still in memory
      return {
        jobId: job.id,
        status: job.status,
        result: job.result || null,
      };
    }

    // Job not in memory, check database
    const audit = await AuditResult.findOne({ auditId: jobId });
    console.log("Audit in database:", !!audit);

    if (audit) {
      return {
        jobId,
        status: audit.status,
        result:
          audit.status === "completed"
            ? {
                score: audit.score,
                scores: audit.scores,
                issues: audit.issues,
                summary: audit.summary,
                pageInfo: audit.pageInfo,
              }
            : null,
        error: audit.errorMessage,
      };
    }

    return null;
  }
}

module.exports = new AuditProcessor();
