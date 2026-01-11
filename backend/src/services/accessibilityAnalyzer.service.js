/**
 * Accessibility Analyzer Service
 * Analyzes web pages for WCAG 2.1 compliance
 */
class AccessibilityAnalyzer {
  constructor() {
    this.rules = this.initializeRules();
  }

  /**
   * Initialize accessibility rules based on WCAG 2.1
   */
  initializeRules() {
    return {
      // Level A (Must have)
      "img-alt": {
        id: "img-alt",
        description: "Images must have alternate text",
        impact: "critical",
        wcagCriteria: "1.1.1",
        wcagLevel: "A",
        category: "perceivable",
      },
      "link-name": {
        id: "link-name",
        description: "Links must have discernible text",
        impact: "serious",
        wcagCriteria: "2.4.4",
        wcagLevel: "A",
        category: "operable",
      },
      "button-name": {
        id: "button-name",
        description: "Buttons must have discernible text",
        impact: "critical",
        wcagCriteria: "4.1.2",
        wcagLevel: "A",
        category: "robust",
      },
      "form-label": {
        id: "form-label",
        description: "Form elements must have labels",
        impact: "critical",
        wcagCriteria: "1.3.1",
        wcagLevel: "A",
        category: "perceivable",
      },
      "html-lang": {
        id: "html-lang",
        description: "HTML element must have a lang attribute",
        impact: "serious",
        wcagCriteria: "3.1.1",
        wcagLevel: "A",
        category: "understandable",
      },
      "page-title": {
        id: "page-title",
        description: "Page must have a title",
        impact: "serious",
        wcagCriteria: "2.4.2",
        wcagLevel: "A",
        category: "operable",
      },
      "heading-order": {
        id: "heading-order",
        description: "Headings must be in logical order",
        impact: "moderate",
        wcagCriteria: "1.3.1",
        wcagLevel: "A",
        category: "perceivable",
      },
      "landmark-main": {
        id: "landmark-main",
        description: "Page should have a main landmark",
        impact: "moderate",
        wcagCriteria: "1.3.1",
        wcagLevel: "A",
        category: "perceivable",
      },
      "skip-link": {
        id: "skip-link",
        description: "Page should have a skip navigation link",
        impact: "moderate",
        wcagCriteria: "2.4.1",
        wcagLevel: "A",
        category: "operable",
      },
      // Level AA (Should have)
      "color-contrast": {
        id: "color-contrast",
        description: "Text must have sufficient color contrast",
        impact: "serious",
        wcagCriteria: "1.4.3",
        wcagLevel: "AA",
        category: "perceivable",
      },
      "focus-visible": {
        id: "focus-visible",
        description: "Focus must be visible on interactive elements",
        impact: "serious",
        wcagCriteria: "2.4.7",
        wcagLevel: "AA",
        category: "operable",
      },
      "target-size": {
        id: "target-size",
        description: "Touch targets should be at least 44x44 pixels",
        impact: "moderate",
        wcagCriteria: "2.5.5",
        wcagLevel: "AAA",
        category: "operable",
      },
    };
  }

  /**
   * Analyze website for accessibility issues
   */
  async analyze(websiteData) {
    const issues = [];
    const passedChecks = [];
    const { domData, contrastData, html } = websiteData;

    // Check page title
    if (
      !domData.documentInfo.title ||
      domData.documentInfo.title.trim() === ""
    ) {
      issues.push(
        this.createIssue("page-title", {
          element: "<title>",
          recommendation: "Add a descriptive title to the page",
        })
      );
    } else {
      passedChecks.push("page-title");
    }

    // Check HTML lang attribute
    if (!domData.documentInfo.lang) {
      issues.push(
        this.createIssue("html-lang", {
          element: "<html>",
          recommendation:
            'Add a lang attribute to the HTML element (e.g., lang="en")',
        })
      );
    } else {
      passedChecks.push("html-lang");
    }

    // Check for main landmark
    if (!domData.documentInfo.hasMainLandmark) {
      issues.push(
        this.createIssue("landmark-main", {
          element: "document",
          recommendation:
            'Add a <main> element or role="main" to identify the main content area',
        })
      );
    } else {
      passedChecks.push("landmark-main");
    }

    // Check for skip link
    if (!domData.documentInfo.hasSkipLink) {
      issues.push(
        this.createIssue("skip-link", {
          element: "document",
          recommendation:
            "Add a skip navigation link at the beginning of the page",
        })
      );
    } else {
      passedChecks.push("skip-link");
    }

    // Check heading order
    const headingIssues = this.checkHeadingOrder(
      domData.documentInfo.headingStructure
    );
    if (headingIssues.length > 0) {
      headingIssues.forEach((issue) => issues.push(issue));
    } else {
      passedChecks.push("heading-order");
    }

    // Analyze elements
    let hasAltIssues = false;
    let hasLinkIssues = false;
    let hasButtonIssues = false;
    let hasFormLabelIssues = false;

    domData.elements.forEach((element) => {
      // Check images for alt text
      if (element.tagName === "img") {
        if (!element.alt && element.ariaHidden !== "true") {
          hasAltIssues = true;
          issues.push(
            this.createIssue("img-alt", {
              element: `<img src="${element.src?.substring(0, 50)}...">`,
              selector: element.id ? `#${element.id}` : ".img",
              recommendation:
                "Add an alt attribute describing the image content",
            })
          );
        }
      }

      // Check links for accessible names
      if (element.tagName === "a") {
        const hasAccessibleName =
          element.textContent?.trim() || element.ariaLabel;
        if (!hasAccessibleName) {
          hasLinkIssues = true;
          issues.push(
            this.createIssue("link-name", {
              element: `<a href="${element.href?.substring(0, 50)}">`,
              selector: element.id ? `#${element.id}` : "a",
              recommendation: "Add visible text or aria-label to the link",
            })
          );
        }
      }

      // Check buttons for accessible names
      if (element.tagName === "button") {
        const hasAccessibleName =
          element.textContent?.trim() || element.ariaLabel;
        if (!hasAccessibleName) {
          hasButtonIssues = true;
          issues.push(
            this.createIssue("button-name", {
              element: "<button>",
              selector: element.id ? `#${element.id}` : "button",
              recommendation: "Add visible text or aria-label to the button",
            })
          );
        }
      }

      // Check form elements for labels
      if (["input", "select", "textarea"].includes(element.tagName)) {
        if (
          element.type !== "hidden" &&
          !element.hasLabel &&
          !element.ariaLabel &&
          !element.labelledBy
        ) {
          hasFormLabelIssues = true;
          issues.push(
            this.createIssue("form-label", {
              element: `<${element.tagName} type="${element.type || "text"}">`,
              selector: element.id ? `#${element.id}` : element.tagName,
              recommendation: "Associate a <label> element or add aria-label",
            })
          );
        }
      }
    });

    // Add passed checks for elements without issues
    if (!hasAltIssues) passedChecks.push("img-alt");
    if (!hasLinkIssues) passedChecks.push("link-name");
    if (!hasButtonIssues) passedChecks.push("button-name");
    if (!hasFormLabelIssues) passedChecks.push("form-label");

    // Analyze color contrast (simplified)
    const contrastIssues = this.checkColorContrast(contrastData);
    if (contrastIssues.length > 0) {
      contrastIssues.forEach((issue) => issues.push(issue));
    } else {
      passedChecks.push("color-contrast");
    }

    // Calculate scores
    const scores = this.calculateScores(issues, passedChecks);

    return {
      issues,
      passedChecks,
      scores,
      summary: this.generateSummary(issues),
    };
  }

  /**
   * Check heading order
   */
  checkHeadingOrder(headings) {
    const issues = [];
    let previousLevel = 0;

    // Check if there's an h1
    const hasH1 = headings.some((h) => h.level === 1);
    if (!hasH1 && headings.length > 0) {
      issues.push(
        this.createIssue("heading-order", {
          element: "headings",
          description: "Page is missing an h1 heading",
          recommendation: "Add an h1 element as the main page heading",
        })
      );
    }

    // Check for skipped levels
    headings.forEach((heading, index) => {
      if (previousLevel > 0 && heading.level > previousLevel + 1) {
        issues.push(
          this.createIssue("heading-order", {
            element: `<h${heading.level}>${heading.text.substring(0, 30)}...`,
            description: `Heading level skipped from h${previousLevel} to h${heading.level}`,
            recommendation: `Use h${previousLevel + 1} instead of h${
              heading.level
            }`,
          })
        );
      }
      previousLevel = heading.level;
    });

    return issues;
  }

  /**
   * Check color contrast (simplified)
   */
  checkColorContrast(contrastData) {
    const issues = [];

    contrastData.forEach((element) => {
      const ratio = this.calculateContrastRatio(
        element.color,
        element.backgroundColor
      );
      const fontSize = parseFloat(element.fontSize);
      const isBold = parseInt(element.fontWeight) >= 700;

      // WCAG AA requirements
      const requiredRatio =
        fontSize >= 18 || (fontSize >= 14 && isBold) ? 3 : 4.5;

      if (ratio !== null && ratio < requiredRatio) {
        issues.push(
          this.createIssue("color-contrast", {
            element: `<${element.tagName}>${element.text?.substring(0, 20)}...`,
            description: `Contrast ratio ${ratio.toFixed(
              2
            )}:1 is below required ${requiredRatio}:1`,
            recommendation:
              "Increase the contrast between text and background colors",
          })
        );
      }
    });

    // Limit to first 5 contrast issues to avoid overwhelming
    return issues.slice(0, 5);
  }

  /**
   * Calculate contrast ratio between two colors
   */
  calculateContrastRatio(foreground, background) {
    try {
      const fgLuminance = this.getLuminance(this.parseColor(foreground));
      const bgLuminance = this.getLuminance(this.parseColor(background));

      if (fgLuminance === null || bgLuminance === null) return null;

      const lighter = Math.max(fgLuminance, bgLuminance);
      const darker = Math.min(fgLuminance, bgLuminance);

      return (lighter + 0.05) / (darker + 0.05);
    } catch {
      return null;
    }
  }

  /**
   * Parse color string to RGB
   */
  parseColor(colorString) {
    if (!colorString) return null;

    // RGB/RGBA format
    const rgbMatch = colorString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (rgbMatch) {
      return {
        r: parseInt(rgbMatch[1]),
        g: parseInt(rgbMatch[2]),
        b: parseInt(rgbMatch[3]),
      };
    }
    return null;
  }

  /**
   * Calculate relative luminance
   */
  getLuminance(rgb) {
    if (!rgb) return null;

    const rsRGB = rgb.r / 255;
    const gsRGB = rgb.g / 255;
    const bsRGB = rgb.b / 255;

    const r =
      rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
    const g =
      gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
    const b =
      bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  /**
   * Create an issue object
   */
  createIssue(ruleId, data) {
    const rule = this.rules[ruleId];
    return {
      id: `${ruleId}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      ruleId,
      type: "error",
      category: rule.category,
      title: rule.description,
      description: data.description || rule.description,
      impact: rule.impact,
      element: data.element || null,
      selector: data.selector || null,
      recommendation: data.recommendation || null,
      wcagCriteria: rule.wcagCriteria,
      wcagLevel: rule.wcagLevel,
      helpUrl: `https://www.w3.org/WAI/WCAG21/Understanding/${this.getWcagUrl(
        rule.wcagCriteria
      )}`,
    };
  }

  /**
   * Get WCAG understanding URL
   */
  getWcagUrl(criteria) {
    const urlMap = {
      "1.1.1": "non-text-content",
      "1.3.1": "info-and-relationships",
      "1.4.3": "contrast-minimum",
      "2.4.1": "bypass-blocks",
      "2.4.2": "page-titled",
      "2.4.4": "link-purpose-in-context",
      "2.4.7": "focus-visible",
      "2.5.5": "target-size",
      "3.1.1": "language-of-page",
      "4.1.2": "name-role-value",
    };
    return urlMap[criteria] || "understanding-wcag";
  }

  /**
   * Calculate accessibility scores
   */
  calculateScores(issues, passedChecks) {
    const totalChecks = issues.length + passedChecks.length;
    if (totalChecks === 0) return { overall: 100, byCategory: {} };

    // Weight issues by impact
    const impactWeights = {
      critical: 10,
      serious: 7,
      moderate: 4,
      minor: 1,
    };

    let totalWeight = 0;
    let issueWeight = 0;

    issues.forEach((issue) => {
      const weight = impactWeights[issue.impact] || 5;
      issueWeight += weight;
      totalWeight += weight;
    });

    passedChecks.forEach(() => {
      totalWeight += 5; // Average weight for passed checks
    });

    const overall = Math.max(
      0,
      Math.round(100 - (issueWeight / totalWeight) * 100)
    );

    // Score by category
    const categories = ["perceivable", "operable", "understandable", "robust"];
    const byCategory = {};

    categories.forEach((category) => {
      const categoryIssues = issues.filter((i) => i.category === category);
      const categoryWeight = categoryIssues.reduce(
        (sum, i) => sum + (impactWeights[i.impact] || 5),
        0
      );
      const maxCategoryWeight = (categoryIssues.length + 3) * 10; // Assume some passed
      byCategory[category] = Math.max(
        0,
        Math.round(100 - (categoryWeight / maxCategoryWeight) * 100)
      );
    });

    return { overall, byCategory };
  }

  /**
   * Generate summary of issues
   */
  generateSummary(issues) {
    return {
      totalIssues: issues.length,
      criticalIssues: issues.filter((i) => i.impact === "critical").length,
      seriousIssues: issues.filter((i) => i.impact === "serious").length,
      moderateIssues: issues.filter((i) => i.impact === "moderate").length,
      minorIssues: issues.filter((i) => i.impact === "minor").length,
      byCategory: {
        perceivable: issues.filter((i) => i.category === "perceivable").length,
        operable: issues.filter((i) => i.category === "operable").length,
        understandable: issues.filter((i) => i.category === "understandable")
          .length,
        robust: issues.filter((i) => i.category === "robust").length,
      },
    };
  }
}

module.exports = new AccessibilityAnalyzer();
