const puppeteer = require("puppeteer");
const { AxePuppeteer } = require("@axe-core/puppeteer");

/**
 * Axe Core Accessibility Service
 * Integrates axe-core for automated WCAG compliance testing
 */
class AxeAccessibilityService {
  constructor() {
    this.browser = null;

    // WCAG criteria mapping
    this.wcagMapping = {
      // Level A
      "area-alt": {
        criteria: "1.1.1",
        level: "A",
        description: "Non-text Content",
      },
      "image-alt": {
        criteria: "1.1.1",
        level: "A",
        description: "Non-text Content",
      },
      "input-image-alt": {
        criteria: "1.1.1",
        level: "A",
        description: "Non-text Content",
      },
      "object-alt": {
        criteria: "1.1.1",
        level: "A",
        description: "Non-text Content",
      },
      "svg-img-alt": {
        criteria: "1.1.1",
        level: "A",
        description: "Non-text Content",
      },
      "video-caption": {
        criteria: "1.2.2",
        level: "A",
        description: "Captions (Prerecorded)",
      },
      "audio-caption": {
        criteria: "1.2.2",
        level: "A",
        description: "Captions (Prerecorded)",
      },
      "definition-list": {
        criteria: "1.3.1",
        level: "A",
        description: "Info and Relationships",
      },
      dlitem: {
        criteria: "1.3.1",
        level: "A",
        description: "Info and Relationships",
      },
      list: {
        criteria: "1.3.1",
        level: "A",
        description: "Info and Relationships",
      },
      listitem: {
        criteria: "1.3.1",
        level: "A",
        description: "Info and Relationships",
      },
      "th-has-data-cells": {
        criteria: "1.3.1",
        level: "A",
        description: "Info and Relationships",
      },
      "td-headers-attr": {
        criteria: "1.3.1",
        level: "A",
        description: "Info and Relationships",
      },
      label: {
        criteria: "1.3.1",
        level: "A",
        description: "Info and Relationships",
      },
      "p-as-heading": {
        criteria: "1.3.1",
        level: "A",
        description: "Info and Relationships",
      },
      "color-contrast": {
        criteria: "1.4.3",
        level: "AA",
        description: "Contrast (Minimum)",
      },
      "meta-viewport": {
        criteria: "1.4.4",
        level: "AA",
        description: "Resize Text",
      },
      bypass: { criteria: "2.4.1", level: "A", description: "Bypass Blocks" },
      "document-title": {
        criteria: "2.4.2",
        level: "A",
        description: "Page Titled",
      },
      "link-name": {
        criteria: "2.4.4",
        level: "A",
        description: "Link Purpose (In Context)",
      },
      "heading-order": {
        criteria: "2.4.6",
        level: "AA",
        description: "Headings and Labels",
      },
      "focus-order-semantics": {
        criteria: "2.4.3",
        level: "A",
        description: "Focus Order",
      },
      "html-has-lang": {
        criteria: "3.1.1",
        level: "A",
        description: "Language of Page",
      },
      "html-lang-valid": {
        criteria: "3.1.1",
        level: "A",
        description: "Language of Page",
      },
      "valid-lang": {
        criteria: "3.1.2",
        level: "AA",
        description: "Language of Parts",
      },
      "button-name": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "form-field-multiple-labels": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "frame-title": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "input-button-name": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "select-name": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "aria-allowed-attr": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "aria-hidden-body": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "aria-required-attr": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "aria-required-children": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "aria-required-parent": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "aria-roles": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "aria-valid-attr-value": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "aria-valid-attr": {
        criteria: "4.1.2",
        level: "A",
        description: "Name, Role, Value",
      },
      "duplicate-id-active": {
        criteria: "4.1.1",
        level: "A",
        description: "Parsing",
      },
      "duplicate-id-aria": {
        criteria: "4.1.1",
        level: "A",
        description: "Parsing",
      },
      "duplicate-id": { criteria: "4.1.1", level: "A", description: "Parsing" },
    };

    // Impact to severity mapping
    this.impactMapping = {
      critical: "critical",
      serious: "serious",
      moderate: "moderate",
      minor: "minor",
    };
  }

  /**
   * Initialize browser
   */
  async initBrowser() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: "new",
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
        ],
      });
    }
    return this.browser;
  }

  /**
   * Close browser
   */
  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  /**
   * Run axe-core analysis on a URL
   */
  async analyzeUrl(url, options = {}) {
    const browser = await this.initBrowser();
    const page = await browser.newPage();

    try {
      await page.goto(url, {
        waitUntil: "networkidle2",
        timeout: options.timeout || 30000,
      });

      // Wait for page to stabilize
      try {
        await page.evaluate(
          () => new Promise((resolve) => setTimeout(resolve, 1000))
        );
      } catch (err) {
        if (!err.message.includes("Execution context was destroyed")) throw err;
      }

      return await this.runAxe(page, options);
    } finally {
      await page.close();
    }
  }

  /**
   * Run axe-core analysis on HTML content
   */
  async analyzeHtml(html, options = {}) {
    const browser = await this.initBrowser();
    const page = await browser.newPage();

    try {
      await page.setContent(html, {
        waitUntil: "networkidle0",
      });

      return await this.runAxe(page, options);
    } finally {
      await page.close();
    }
  }

  /**
   * Run axe-core on a page
   */
  async runAxe(page, options = {}) {
    const {
      runOnly = null,
      exclude = [],
      includeRules = null,
      disableRules = [],
    } = options;

    // Configure axe options
    const axeOptions = {
      runOnly: runOnly || {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"],
      },
    };

    if (includeRules) {
      axeOptions.runOnly = { type: "rule", values: includeRules };
    }

    if (disableRules.length > 0) {
      axeOptions.rules = {};
      disableRules.forEach((rule) => {
        axeOptions.rules[rule] = { enabled: false };
      });
    }

    // Run axe-core
    const axeBuilder = new AxePuppeteer(page);

    // Add exclusions
    exclude.forEach((selector) => axeBuilder.exclude(selector));

    const results = await axeBuilder.options(axeOptions).analyze();

    // Process and categorize results
    return this.processResults(results);
  }

  /**
   * Process axe-core results
   */
  processResults(results) {
    const violations = this.processViolations(results.violations);
    const incomplete = this.processIncomplete(results.incomplete);
    const passes = this.processPasses(results.passes);

    // Calculate scores
    const scores = this.calculateScores(violations, passes);

    // Categorize by WCAG level
    const byLevel = this.categorizeByLevel(violations);

    // Group by category
    const byCategory = this.categorizeByType(violations);

    return {
      violations,
      incomplete,
      passes,
      scores,
      byLevel,
      byCategory,
      summary: {
        totalViolations: violations.length,
        totalNodes: violations.reduce((sum, v) => sum + v.nodes.length, 0),
        totalPasses: passes.length,
        totalIncomplete: incomplete.length,
        criticalViolations: violations.filter((v) => v.impact === "critical")
          .length,
        seriousViolations: violations.filter((v) => v.impact === "serious")
          .length,
        moderateViolations: violations.filter((v) => v.impact === "moderate")
          .length,
        minorViolations: violations.filter((v) => v.impact === "minor").length,
      },
      timestamp: new Date().toISOString(),
    };
  }

  /**
   * Process violations
   */
  processViolations(violations) {
    return violations.map((violation) => {
      const wcagInfo = this.wcagMapping[violation.id] || {};

      return {
        id: violation.id,
        impact: violation.impact,
        description: violation.description,
        help: violation.help,
        helpUrl: violation.helpUrl,
        tags: violation.tags,
        wcagCriteria:
          wcagInfo.criteria || this.extractWcagFromTags(violation.tags),
        wcagLevel: wcagInfo.level || this.extractLevelFromTags(violation.tags),
        wcagDescription: wcagInfo.description,
        nodes: violation.nodes.map((node) => ({
          html: node.html.substring(0, 500),
          target: node.target,
          failureSummary: node.failureSummary,
          impact: node.impact,
        })),
      };
    });
  }

  /**
   * Process incomplete checks
   */
  processIncomplete(incomplete) {
    return incomplete.map((item) => ({
      id: item.id,
      impact: item.impact,
      description: item.description,
      help: item.help,
      helpUrl: item.helpUrl,
      nodes: item.nodes.map((node) => ({
        html: node.html.substring(0, 500),
        target: node.target,
        message: node.any?.[0]?.message || node.none?.[0]?.message,
      })),
    }));
  }

  /**
   * Process passes
   */
  processPasses(passes) {
    return passes.map((pass) => ({
      id: pass.id,
      description: pass.description,
      help: pass.help,
      nodeCount: pass.nodes.length,
    }));
  }

  /**
   * Extract WCAG criteria from tags
   */
  extractWcagFromTags(tags) {
    const wcagTag = tags.find(
      (tag) => tag.startsWith("wcag") && /\d+/.test(tag)
    );
    if (wcagTag) {
      const match = wcagTag.match(/wcag(\d)(\d)(\d)/);
      if (match) {
        return `${match[1]}.${match[2]}.${match[3]}`;
      }
    }
    return null;
  }

  /**
   * Extract WCAG level from tags
   */
  extractLevelFromTags(tags) {
    if (tags.includes("wcag2aaa") || tags.includes("wcag21aaa")) return "AAA";
    if (tags.includes("wcag2aa") || tags.includes("wcag21aa")) return "AA";
    if (tags.includes("wcag2a") || tags.includes("wcag21a")) return "A";
    return null;
  }

  /**
   * Calculate accessibility scores
   */
  calculateScores(violations, passes) {
    const totalChecks = violations.length + passes.length;
    if (totalChecks === 0) return { overall: 100, byImpact: {}, byLevel: {} };

    // Base score calculation
    const passRate = passes.length / totalChecks;
    let score = Math.round(passRate * 100);

    // More reasonable deductions based on impact
    const impactDeductions = {
      critical: 8,
      serious: 5,
      moderate: 3,
      minor: 1,
    };

    violations.forEach((v) => {
      const deduction = impactDeductions[v.impact] || 3;
      score -= deduction * Math.min(v.nodes.length, 2); // Cap at 2 nodes per rule
    });

    score = Math.max(0, Math.min(100, Math.round(score)));

    // Score by impact
    const byImpact = {
      critical:
        100 - violations.filter((v) => v.impact === "critical").length * 15,
      serious:
        100 - violations.filter((v) => v.impact === "serious").length * 10,
      moderate:
        100 - violations.filter((v) => v.impact === "moderate").length * 6,
      minor: 100 - violations.filter((v) => v.impact === "minor").length * 3,
    };

    // Score by WCAG level
    const levelA = violations.filter((v) => v.wcagLevel === "A");
    const levelAA = violations.filter((v) => v.wcagLevel === "AA");
    const levelAAA = violations.filter((v) => v.wcagLevel === "AAA");

    const byLevel = {
      A: Math.max(0, 100 - levelA.length * 8),
      AA: Math.max(0, 100 - levelAA.length * 8),
      AAA: Math.max(0, 100 - levelAAA.length * 8),
    };

    return {
      overall: score,
      byImpact,
      byLevel,
    };
  }

  /**
   * Categorize violations by WCAG level
   */
  categorizeByLevel(violations) {
    return {
      A: violations.filter((v) => v.wcagLevel === "A"),
      AA: violations.filter((v) => v.wcagLevel === "AA"),
      AAA: violations.filter((v) => v.wcagLevel === "AAA"),
      other: violations.filter((v) => !v.wcagLevel),
    };
  }

  /**
   * Categorize violations by type
   */
  categorizeByType(violations) {
    const categories = {
      perceivable: [],
      operable: [],
      understandable: [],
      robust: [],
      "best-practice": [],
    };

    violations.forEach((v) => {
      const wcagCriteria = v.wcagCriteria;

      if (wcagCriteria) {
        const principle = wcagCriteria.charAt(0);
        switch (principle) {
          case "1":
            categories.perceivable.push(v);
            break;
          case "2":
            categories.operable.push(v);
            break;
          case "3":
            categories.understandable.push(v);
            break;
          case "4":
            categories.robust.push(v);
            break;
          default:
            categories["best-practice"].push(v);
        }
      } else if (v.tags.includes("best-practice")) {
        categories["best-practice"].push(v);
      }
    });

    return categories;
  }

  /**
   * Get WCAG compliance status
   */
  getComplianceStatus(violations) {
    const levelAViolations = violations.filter((v) => v.wcagLevel === "A");
    const levelAAViolations = violations.filter((v) => v.wcagLevel === "AA");
    const levelAAAViolations = violations.filter((v) => v.wcagLevel === "AAA");

    return {
      levelA: {
        compliant: levelAViolations.length === 0,
        violations: levelAViolations.length,
        critical: levelAViolations.filter((v) => v.impact === "critical")
          .length,
      },
      levelAA: {
        compliant:
          levelAViolations.length === 0 && levelAAViolations.length === 0,
        violations: levelAAViolations.length,
        critical: levelAAViolations.filter((v) => v.impact === "critical")
          .length,
      },
      levelAAA: {
        compliant:
          levelAViolations.length === 0 &&
          levelAAViolations.length === 0 &&
          levelAAAViolations.length === 0,
        violations: levelAAAViolations.length,
        critical: levelAAAViolations.filter((v) => v.impact === "critical")
          .length,
      },
    };
  }

  /**
   * Generate detailed report
   */
  generateReport(results) {
    const compliance = this.getComplianceStatus(results.violations);

    return {
      title: "Axe-core Accessibility Analysis Report",
      timestamp: results.timestamp,
      summary: results.summary,
      scores: results.scores,
      compliance,
      violations: results.violations.map((v) => ({
        ...v,
        recommendations: this.getRecommendations(v),
      })),
      incomplete: results.incomplete,
      passes: results.passes,
      wcagPrinciples: {
        perceivable: results.byCategory.perceivable.length,
        operable: results.byCategory.operable.length,
        understandable: results.byCategory.understandable.length,
        robust: results.byCategory.robust.length,
      },
    };
  }

  /**
   * Get recommendations for a violation
   */
  getRecommendations(violation) {
    const recommendations = [];

    if (violation.help) {
      recommendations.push(violation.help);
    }

    violation.nodes.forEach((node) => {
      if (node.failureSummary) {
        const fixes = node.failureSummary
          .split("\n")
          .filter((line) => line.trim().startsWith("Fix"))
          .map((line) =>
            line
              .replace(/^Fix\s*(any|all)\s*of\s*the\s*following:\s*/i, "")
              .trim()
          );

        recommendations.push(...fixes);
      }
    });

    // Remove duplicates
    return [...new Set(recommendations)];
  }
}

module.exports = new AxeAccessibilityService();
