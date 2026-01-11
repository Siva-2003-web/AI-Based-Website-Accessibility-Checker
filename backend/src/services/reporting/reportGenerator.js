const scoreCalculator = require("./scoreCalculator");

/**
 * Report Generator Service
 * Creates comprehensive accessibility audit reports
 */
class ReportGenerator {
  constructor() {
    this.reportVersion = "2.0";
  }

  /**
   * Generate complete audit report
   */
  generateReport(auditData, options = {}) {
    const {
      url,
      issues = [],
      passedChecks = [],
      pageInfo = {},
      analysisDetails = {},
      screenshot,
    } = auditData;

    // Calculate scores
    const scores = scoreCalculator.calculateScores(
      issues,
      passedChecks,
      options
    );

    // Generate report sections
    const report = {
      meta: this.generateMeta(url, options),
      summary: this.generateExecutiveSummary(scores, issues, pageInfo),
      scores,
      issues: this.formatIssues(issues, options),
      recommendations: this.generateRecommendations(issues, scores),
      wcagCompliance: this.generateComplianceReport(scores.wcagCompliance),
      categoryBreakdown: this.generateCategoryBreakdown(issues, scores),
      pageAnalysis: this.generatePageAnalysis(pageInfo, analysisDetails),
      technicalDetails: this.generateTechnicalDetails(analysisDetails),
      screenshot,
      appendix: options.includeAppendix ? this.generateAppendix(issues) : null,
    };

    return report;
  }

  /**
   * Generate report metadata
   */
  generateMeta(url, options = {}) {
    return {
      reportId: `report-${Date.now()}`,
      version: this.reportVersion,
      generatedAt: new Date().toISOString(),
      url,
      auditor: options.auditor || "Automated Audit System",
      standard: "WCAG 2.1",
      targetLevel: options.targetLevel || "AA",
      scope: options.scope || "Single Page",
    };
  }

  /**
   * Generate executive summary
   */
  generateExecutiveSummary(scores, issues, pageInfo) {
    const criticalCount = issues.filter((i) => i.impact === "critical").length;
    const seriousCount = issues.filter((i) => i.impact === "serious").length;

    // Determine overall status
    let status, statusDescription;
    if (scores.overall >= 90) {
      status = "excellent";
      statusDescription =
        "The page demonstrates excellent accessibility practices.";
    } else if (scores.overall >= 75) {
      status = "good";
      statusDescription =
        "The page has good accessibility with some areas for improvement.";
    } else if (scores.overall >= 60) {
      status = "needs-improvement";
      statusDescription =
        "The page has accessibility issues that should be addressed.";
    } else {
      status = "poor";
      statusDescription =
        "The page has significant accessibility barriers that need immediate attention.";
    }

    // Generate key findings
    const keyFindings = this.generateKeyFindings(issues, scores);

    // Generate action items
    const actionItems = this.generateActionItems(issues, scores);

    return {
      status,
      statusDescription,
      overallScore: scores.overall,
      grade: scores.grade,
      pageTitle: pageInfo.title || "Unknown",
      totalIssues: issues.length,
      criticalIssues: criticalCount,
      seriousIssues: seriousCount,
      wcagCompliance: {
        levelA: scores.wcagCompliance.levelA.compliant ? "Pass" : "Fail",
        levelAA: scores.wcagCompliance.levelAA.compliant ? "Pass" : "Fail",
      },
      keyFindings,
      actionItems,
      estimatedFixTime: this.estimateFixTime(issues),
      businessImpact: this.assessBusinessImpact(scores, issues),
    };
  }

  /**
   * Generate key findings
   */
  generateKeyFindings(issues, scores) {
    const findings = [];

    // Critical issues finding
    const criticalCount = issues.filter((i) => i.impact === "critical").length;
    if (criticalCount > 0) {
      findings.push({
        type: "critical",
        title: "Critical Accessibility Barriers",
        description: `Found ${criticalCount} critical issue(s) that prevent some users from accessing content.`,
        priority: "immediate",
      });
    }

    // Category-specific findings
    for (const [category, data] of Object.entries(scores.categories)) {
      if (data.score < 70) {
        findings.push({
          type: "category",
          title: `${this.capitalizeCategory(category)} Issues`,
          description: `${category} category scored ${data.score}/100 with ${data.issues} issue(s).`,
          priority: data.score < 50 ? "high" : "medium",
        });
      }
    }

    // WCAG compliance finding
    if (!scores.wcagCompliance.levelA.compliant) {
      findings.push({
        type: "compliance",
        title: "WCAG Level A Not Met",
        description: `Page fails ${scores.wcagCompliance.levelA.failingCriteria.length} Level A criteria.`,
        priority: "immediate",
      });
    }

    return findings.slice(0, 5);
  }

  /**
   * Generate action items
   */
  generateActionItems(issues, scores) {
    const actions = [];

    // Group issues by rule
    const issuesByRule = {};
    issues.forEach((issue) => {
      if (!issuesByRule[issue.ruleId]) {
        issuesByRule[issue.ruleId] = { count: 0, impact: issue.impact, issue };
      }
      issuesByRule[issue.ruleId].count++;
    });

    // Sort by impact and count
    const sortedRules = Object.entries(issuesByRule).sort((a, b) => {
      const impactOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
      if (impactOrder[a[1].impact] !== impactOrder[b[1].impact]) {
        return impactOrder[a[1].impact] - impactOrder[b[1].impact];
      }
      return b[1].count - a[1].count;
    });

    // Generate action items
    sortedRules.slice(0, 5).forEach(([ruleId, data]) => {
      actions.push({
        action: data.issue.title || ruleId,
        affectedElements: data.count,
        priority:
          data.impact === "critical"
            ? "immediate"
            : data.impact === "serious"
            ? "high"
            : "medium",
        wcagCriteria: data.issue.wcagCriteria,
        effort: this.estimateEffort(ruleId, data.count),
      });
    });

    return actions;
  }

  /**
   * Format issues for report
   */
  formatIssues(issues, options = {}) {
    const groupBy = options.groupBy || "impact";

    // Sort issues
    const sortedIssues = [...issues].sort((a, b) => {
      const impactOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
      return (impactOrder[a.impact] || 4) - (impactOrder[b.impact] || 4);
    });

    // Format each issue
    const formatted = sortedIssues.map((issue, index) => ({
      id: issue.id || `issue-${index + 1}`,
      ruleId: issue.ruleId,
      title: issue.title,
      description: issue.description,
      impact: issue.impact,
      category: issue.category,
      wcagCriteria: issue.wcagCriteria,
      wcagLevel: issue.wcagLevel,
      element: this.truncateElement(issue.element),
      selector: issue.selector,
      recommendation: issue.recommendation,
      helpUrl: issue.helpUrl,
      source: issue.source,
    }));

    // Group if requested
    if (groupBy === "impact") {
      return {
        critical: formatted.filter((i) => i.impact === "critical"),
        serious: formatted.filter((i) => i.impact === "serious"),
        moderate: formatted.filter((i) => i.impact === "moderate"),
        minor: formatted.filter((i) => i.impact === "minor"),
      };
    } else if (groupBy === "category") {
      const grouped = {};
      formatted.forEach((issue) => {
        const cat = issue.category || "other";
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(issue);
      });
      return grouped;
    }

    return { all: formatted };
  }

  /**
   * Generate recommendations section
   */
  generateRecommendations(issues, scores) {
    const recommendations = {
      immediate: [],
      shortTerm: [],
      longTerm: [],
    };

    // Immediate: Critical issues
    issues
      .filter((i) => i.impact === "critical")
      .forEach((issue) => {
        if (!recommendations.immediate.find((r) => r.ruleId === issue.ruleId)) {
          recommendations.immediate.push({
            ruleId: issue.ruleId,
            title: issue.title,
            recommendation: issue.recommendation,
            affectedCount: issues.filter((i) => i.ruleId === issue.ruleId)
              .length,
            estimatedTime: "15 mins",
          });
        }
      });

    // Short-term: Serious issues
    issues
      .filter((i) => i.impact === "serious")
      .forEach((issue) => {
        if (!recommendations.shortTerm.find((r) => r.ruleId === issue.ruleId)) {
          recommendations.shortTerm.push({
            ruleId: issue.ruleId,
            title: issue.title,
            recommendation: issue.recommendation,
            affectedCount: issues.filter((i) => i.ruleId === issue.ruleId)
              .length,
            estimatedTime: "30 mins",
          });
        }
      });

    // Long-term: Moderate/minor + improvements
    issues
      .filter((i) => ["moderate", "minor"].includes(i.impact))
      .forEach((issue) => {
        if (!recommendations.longTerm.find((r) => r.ruleId === issue.ruleId)) {
          recommendations.longTerm.push({
            ruleId: issue.ruleId,
            title: issue.title,
            recommendation: issue.recommendation,
            affectedCount: issues.filter((i) => i.ruleId === issue.ruleId)
              .length,
            estimatedTime: "1 hour",
          });
        }
      });

    // Limit each category
    recommendations.immediate = recommendations.immediate.slice(0, 5);
    recommendations.shortTerm = recommendations.shortTerm.slice(0, 5);
    recommendations.longTerm = recommendations.longTerm.slice(0, 5);

    return recommendations;
  }

  /**
   * Generate WCAG compliance report
   */
  generateComplianceReport(wcagCompliance) {
    return {
      summary: {
        levelA: wcagCompliance.levelA.compliant ? "Compliant" : "Non-Compliant",
        levelAA: wcagCompliance.levelAA.compliant
          ? "Compliant"
          : "Non-Compliant",
        levelAAA: wcagCompliance.levelAAA.compliant
          ? "Compliant"
          : "Non-Compliant",
        targetLevel: wcagCompliance.targetLevel,
      },
      details: {
        levelA: {
          status: wcagCompliance.levelA.compliant,
          issueCount: wcagCompliance.levelA.issues,
          score: wcagCompliance.levelA.score,
          failingCriteria: wcagCompliance.levelA.failingCriteria.map((c) => ({
            criteria: c,
            title: this.getWcagTitle(c),
            principle: this.getWcagPrinciple(c),
          })),
        },
        levelAA: {
          status: wcagCompliance.levelAA.compliant,
          issueCount: wcagCompliance.levelAA.issues,
          score: wcagCompliance.levelAA.score,
          failingCriteria: wcagCompliance.levelAA.failingCriteria.map((c) => ({
            criteria: c,
            title: this.getWcagTitle(c),
            principle: this.getWcagPrinciple(c),
          })),
        },
      },
    };
  }

  /**
   * Generate category breakdown
   */
  generateCategoryBreakdown(issues, scores) {
    const breakdown = {};

    for (const [category, data] of Object.entries(scores.categories)) {
      const categoryIssues = issues.filter(
        (i) => this.mapToCategory(i.category) === category
      );

      breakdown[category] = {
        score: data.score,
        status:
          data.score >= 80 ? "good" : data.score >= 60 ? "needs-work" : "poor",
        totalIssues: data.issues,
        criticalIssues: data.critical,
        seriousIssues: data.serious,
        topIssues: categoryIssues.slice(0, 3).map((i) => ({
          ruleId: i.ruleId,
          title: i.title,
          impact: i.impact,
        })),
        description: this.getCategoryDescription(category),
      };
    }

    return breakdown;
  }

  /**
   * Generate page analysis section
   */
  generatePageAnalysis(pageInfo, analysisDetails) {
    return {
      title: pageInfo.title,
      description: pageInfo.description,
      language: pageInfo.language,
      loadTime: pageInfo.loadTime,
      readingLevel: pageInfo.readingLevel,
      readingGrade: pageInfo.readingGrade,
      imageCount:
        pageInfo.imagesCount || analysisDetails.imageAnalysis?.totalImages,
      structure: {
        hasMain: analysisDetails.htmlStructure?.hasMain,
        hasNav: analysisDetails.htmlStructure?.hasNav,
        headingCount: analysisDetails.htmlStructure?.headingCount,
        landmarkCount: analysisDetails.htmlStructure?.landmarkCount,
      },
      colorContrast: {
        passed: analysisDetails.colorContrast?.passedCount,
        failed: analysisDetails.colorContrast?.issueCount,
      },
    };
  }

  /**
   * Generate technical details
   */
  generateTechnicalDetails(analysisDetails) {
    return {
      analyzersUsed: [
        "axe-core",
        "HTML Structure Analyzer",
        "Image Analyzer",
        "Color Contrast Analyzer",
        "Keyboard Navigation Analyzer",
        "ARIA Validator",
        "WCAG Rules Engine",
        "Text Content Analyzer",
      ],
      wcagVersion: "2.1",
      testingStandard: "WCAG 2.1 Level AA",
      axeCoreSummary: analysisDetails.axeSummary,
      htmlAnalysis: analysisDetails.htmlStructure,
      imageAnalysis: analysisDetails.imageAnalysis,
      ariaAnalysis: analysisDetails.ariaValidation,
      keyboardAnalysis: analysisDetails.keyboardNavigation,
    };
  }

  /**
   * Generate appendix with detailed issue data
   */
  generateAppendix(issues) {
    return {
      fullIssueList: issues.map((issue, index) => ({
        issueNumber: index + 1,
        ...issue,
      })),
      wcagCriteriaReference: this.generateWcagReference(issues),
      glossary: this.generateGlossary(),
    };
  }

  // ==================== Helper Methods ====================

  estimateFixTime(issues) {
    const criticalCount = issues.filter((i) => i.impact === "critical").length;
    const seriousCount = issues.filter((i) => i.impact === "serious").length;
    const moderateCount = issues.filter((i) => i.impact === "moderate").length;
    const minorCount = issues.filter((i) => i.impact === "minor").length;

    const totalMinutes =
      criticalCount * 30 +
      seriousCount * 20 +
      moderateCount * 10 +
      minorCount * 5;

    if (totalMinutes < 60) return `${totalMinutes} minutes`;
    if (totalMinutes < 480) return `${Math.round(totalMinutes / 60)} hours`;
    return `${Math.round(totalMinutes / 480)} days`;
  }

  estimateEffort(ruleId, count) {
    const lowEffortRules = ["image-alt", "html-lang", "label", "link-name"];
    const highEffortRules = ["color-contrast", "focus-order", "keyboard"];

    if (lowEffortRules.some((r) => ruleId.includes(r))) return "low";
    if (highEffortRules.some((r) => ruleId.includes(r))) return "high";
    return "medium";
  }

  assessBusinessImpact(scores, issues) {
    const criticalCount = issues.filter((i) => i.impact === "critical").length;

    if (criticalCount > 5 || scores.overall < 50) {
      return {
        level: "high",
        description:
          "Significant barriers may prevent users with disabilities from using the site.",
        legalRisk: "High risk of accessibility complaints.",
        userImpact:
          "Major impact on user experience for assistive technology users.",
      };
    } else if (scores.overall < 75) {
      return {
        level: "medium",
        description:
          "Some users may experience difficulties navigating or understanding content.",
        legalRisk: "Moderate risk - improvements recommended.",
        userImpact: "Noticeable impact on accessibility for some users.",
      };
    }
    return {
      level: "low",
      description:
        "Site is generally accessible with minor improvements needed.",
      legalRisk: "Low risk with current accessibility level.",
      userImpact: "Minimal impact on user experience.",
    };
  }

  truncateElement(element) {
    if (!element) return "";
    return element.length > 150 ? element.substring(0, 150) + "..." : element;
  }

  capitalizeCategory(category) {
    return category.charAt(0).toUpperCase() + category.slice(1);
  }

  mapToCategory(category) {
    const mapping = {
      images: "perceivable",
      "color-contrast": "perceivable",
      keyboard: "operable",
      links: "operable",
      language: "understandable",
      forms: "understandable",
      aria: "robust",
    };
    return mapping[category] || category;
  }

  getCategoryDescription(category) {
    const descriptions = {
      perceivable:
        "Information and user interface components must be presentable to users in ways they can perceive.",
      operable: "User interface components and navigation must be operable.",
      understandable:
        "Information and the operation of user interface must be understandable.",
      robust:
        "Content must be robust enough to be interpreted by assistive technologies.",
    };
    return descriptions[category] || "";
  }

  getWcagTitle(criteria) {
    const titles = {
      "1.1.1": "Non-text Content",
      "1.3.1": "Info and Relationships",
      "1.4.3": "Contrast (Minimum)",
      "2.1.1": "Keyboard",
      "2.4.4": "Link Purpose",
      "3.1.1": "Language of Page",
      "4.1.2": "Name, Role, Value",
    };
    return titles[criteria] || criteria;
  }

  getWcagPrinciple(criteria) {
    if (criteria.startsWith("1.")) return "Perceivable";
    if (criteria.startsWith("2.")) return "Operable";
    if (criteria.startsWith("3.")) return "Understandable";
    return "Robust";
  }

  generateWcagReference(issues) {
    const criteria = [
      ...new Set(issues.map((i) => i.wcagCriteria).filter(Boolean)),
    ];
    return criteria.map((c) => ({
      criteria: c,
      title: this.getWcagTitle(c),
      principle: this.getWcagPrinciple(c),
      url: `https://www.w3.org/WAI/WCAG21/Understanding/${c.replace(
        /\./g,
        "-"
      )}`,
    }));
  }

  generateGlossary() {
    return [
      { term: "WCAG", definition: "Web Content Accessibility Guidelines" },
      { term: "Level A", definition: "Minimum level of accessibility" },
      {
        term: "Level AA",
        definition:
          "Standard level of accessibility (legal requirement in many jurisdictions)",
      },
      { term: "Level AAA", definition: "Enhanced accessibility level" },
      { term: "ARIA", definition: "Accessible Rich Internet Applications" },
      {
        term: "Screen Reader",
        definition: "Assistive technology that reads screen content aloud",
      },
      {
        term: "Alt Text",
        definition: "Alternative text description for images",
      },
      {
        term: "Focus Indicator",
        definition: "Visual indication of keyboard focus position",
      },
    ];
  }
}

module.exports = new ReportGenerator();
