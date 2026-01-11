/**
 * AI-Powered Recommendation Engine
 * Prioritizes fixes, generates code snippets, and provides context-aware recommendations
 */
class RecommendationEngine {
  constructor() {
    this.openaiClient = null;

    // Fix templates for common issues
    this.fixTemplates = {
      "image-alt-missing": {
        priority: "critical",
        category: "perceivable",
        codeSnippet: (context) =>
          `<img src="${context.src}" alt="${
            context.suggestedAlt || "Descriptive text here"
          }">`,
        description: "Add alt attribute to image",
        effort: "low",
        impact: "high",
      },
      "link-name-missing": {
        priority: "critical",
        category: "operable",
        codeSnippet: (context) =>
          `<a href="${context.href}" aria-label="Descriptive link text">${
            context.content || "Link text"
          }</a>`,
        description: "Add accessible name to link",
        effort: "low",
        impact: "high",
      },
      "button-name-missing": {
        priority: "critical",
        category: "operable",
        codeSnippet: (context) =>
          `<button aria-label="Button description">${
            context.content || "Button"
          }</button>`,
        description: "Add accessible name to button",
        effort: "low",
        impact: "high",
      },
      "form-label-missing": {
        priority: "critical",
        category: "understandable",
        codeSnippet: (context) =>
          `<label for="${context.id}">${
            context.labelText || "Field label"
          }</label>\n<input id="${context.id}" type="${
            context.type || "text"
          }">`,
        description: "Add label to form control",
        effort: "low",
        impact: "high",
      },
      "color-contrast": {
        priority: "serious",
        category: "perceivable",
        codeSnippet: (context) =>
          `.element {\n  color: ${
            context.suggestedColor || "#000000"
          };\n  background-color: ${context.suggestedBg || "#ffffff"};\n}`,
        description: "Adjust color contrast to meet WCAG requirements",
        effort: "medium",
        impact: "high",
      },
      "html-lang-missing": {
        priority: "serious",
        category: "understandable",
        codeSnippet: () => `<html lang="en">`,
        description: "Add language attribute to html element",
        effort: "low",
        impact: "medium",
      },
      "heading-skip": {
        priority: "moderate",
        category: "structure",
        codeSnippet: (context) =>
          `<!-- Change from h${context.from} to h${context.to} -->\n<h${context.correctLevel}>${context.text}</h${context.correctLevel}>`,
        description: "Fix heading hierarchy",
        effort: "low",
        impact: "medium",
      },
      "missing-main-landmark": {
        priority: "serious",
        category: "structure",
        codeSnippet: () =>
          `<main id="main-content">\n  <!-- Main page content -->\n</main>`,
        description: "Add main landmark",
        effort: "medium",
        impact: "medium",
      },
      "skip-link-missing": {
        priority: "moderate",
        category: "operable",
        codeSnippet: () =>
          `<a href="#main-content" class="skip-link">Skip to main content</a>\n\n/* CSS */\n.skip-link {\n  position: absolute;\n  top: -40px;\n  left: 0;\n  padding: 8px;\n  background: #000;\n  color: #fff;\n  z-index: 100;\n}\n.skip-link:focus {\n  top: 0;\n}`,
        description: "Add skip navigation link",
        effort: "medium",
        impact: "medium",
      },
      "focus-indicator-missing": {
        priority: "serious",
        category: "operable",
        codeSnippet: () =>
          `/* Add visible focus indicator */\n:focus {\n  outline: 2px solid #005fcc;\n  outline-offset: 2px;\n}\n\n/* Or use focus-visible for keyboard only */\n:focus-visible {\n  outline: 2px solid #005fcc;\n  outline-offset: 2px;\n}`,
        description: "Add visible focus indicator",
        effort: "low",
        impact: "high",
      },
      "positive-tabindex": {
        priority: "moderate",
        category: "operable",
        codeSnippet: (context) =>
          `<!-- Change from tabindex="${context.value}" to -->\n<${context.element} tabindex="0">`,
        description: "Remove positive tabindex to restore natural tab order",
        effort: "low",
        impact: "medium",
      },
      "aria-required-attr": {
        priority: "critical",
        category: "robust",
        codeSnippet: (context) =>
          `<${context.element} role="${context.role}" ${context.requiredAttrs
            ?.map((a) => `${a}="value"`)
            .join(" ")}>`,
        description: "Add required ARIA attributes",
        effort: "low",
        impact: "high",
      },
      "viewport-zoom": {
        priority: "critical",
        category: "perceivable",
        codeSnippet: () =>
          `<meta name="viewport" content="width=device-width, initial-scale=1">`,
        description: "Allow users to zoom by removing restrictions",
        effort: "low",
        impact: "high",
      },
      "autocomplete-missing": {
        priority: "moderate",
        category: "understandable",
        codeSnippet: (context) =>
          `<input type="${context.type}" name="${context.name}" autocomplete="${context.suggestedAutocomplete}">`,
        description: "Add autocomplete attribute for better user experience",
        effort: "low",
        impact: "medium",
      },
    };

    // Impact scoring weights
    this.impactWeights = {
      critical: 100,
      serious: 75,
      moderate: 50,
      minor: 25,
    };

    // WCAG level weights
    this.levelWeights = {
      A: 100,
      AA: 75,
      AAA: 50,
    };
  }

  /**
   * Initialize OpenAI for advanced recommendations
   */
  async initOpenAI(apiKey) {
    if (!apiKey) return;
    try {
      const { OpenAI } = require("openai");
      this.openaiClient = new OpenAI({ apiKey });
    } catch (error) {
      console.error("OpenAI initialization error:", error);
    }
  }

  /**
   * Generate prioritized recommendations from issues
   */
  generateRecommendations(issues, options = {}) {
    // Score and sort issues
    const scoredIssues = issues
      .map((issue) => ({
        ...issue,
        priorityScore: this.calculatePriorityScore(issue),
      }))
      .sort((a, b) => b.priorityScore - a.priorityScore);

    // Group by category
    const grouped = this.groupByCategory(scoredIssues);

    // Generate recommendations with code snippets
    const recommendations = scoredIssues
      .slice(0, options.limit || 20)
      .map((issue) => this.generateRecommendation(issue));

    // Calculate effort summary
    const effortSummary = this.calculateEffortSummary(recommendations);

    return {
      recommendations,
      grouped,
      effortSummary,
      quickWins: recommendations.filter(
        (r) => r.effort === "low" && r.impact === "high"
      ),
      totalIssues: issues.length,
      criticalCount: issues.filter((i) => i.impact === "critical").length,
    };
  }

  /**
   * Calculate priority score for an issue
   */
  calculatePriorityScore(issue) {
    let score = 0;

    // Impact weight
    score += this.impactWeights[issue.impact] || 0;

    // WCAG level weight
    score += this.levelWeights[issue.wcagLevel] || 0;

    // Boost for common/fixable issues
    if (this.fixTemplates[issue.ruleId]) {
      score += 20;
    }

    // Boost for issues affecting multiple elements
    if (issue.affectedCount > 5) {
      score += 15;
    } else if (issue.affectedCount > 1) {
      score += 10;
    }

    return score;
  }

  /**
   * Generate single recommendation
   */
  generateRecommendation(issue) {
    const template = this.fixTemplates[issue.ruleId];

    const recommendation = {
      id: issue.id,
      ruleId: issue.ruleId,
      priority: issue.impact,
      priorityScore: issue.priorityScore,
      title: issue.title,
      description: issue.description || template?.description,
      category: issue.category,
      wcagCriteria: issue.wcagCriteria,
      wcagLevel: issue.wcagLevel,
      element: issue.element,
      selector: issue.selector,
      effort: template?.effort || "medium",
      impact: this.getImpactLabel(issue.impact),
      steps: this.generateFixSteps(issue),
      codeSnippet: null,
      resources: this.getResources(issue),
    };

    // Generate code snippet
    if (template) {
      try {
        recommendation.codeSnippet = template.codeSnippet(
          this.extractContext(issue)
        );
      } catch (e) {
        recommendation.codeSnippet = issue.recommendation;
      }
    } else {
      recommendation.codeSnippet = issue.recommendation;
    }

    return recommendation;
  }

  /**
   * Generate step-by-step fix instructions
   */
  generateFixSteps(issue) {
    const steps = [];

    switch (issue.ruleId) {
      case "image-alt-missing":
        steps.push(
          "Locate the image in your HTML",
          "Determine if the image is decorative or informative",
          'For decorative images: add alt=""',
          'For informative images: add alt="description of image content"',
          "Ensure alt text is concise (under 125 characters)"
        );
        break;

      case "form-label-missing":
        steps.push(
          "Add an id attribute to the input element",
          "Create a <label> element before the input",
          'Add for="input-id" to the label',
          "Add descriptive text inside the label",
          "Test with screen reader"
        );
        break;

      case "color-contrast":
        steps.push(
          "Identify the text and background colors",
          "Use a contrast checker tool",
          "Adjust colors to meet 4.5:1 ratio (normal text) or 3:1 (large text)",
          "Test with users who have low vision",
          "Consider providing a high contrast mode"
        );
        break;

      case "heading-skip":
        steps.push(
          "Review the heading structure of your page",
          "Ensure headings follow a logical order (h1 → h2 → h3)",
          "Don't skip heading levels",
          "Use only one h1 per page",
          "Consider the outline tool to visualize structure"
        );
        break;

      default:
        steps.push(
          "Review the issue details",
          "Locate the affected element",
          "Apply the recommended fix",
          "Test with assistive technology",
          "Verify the issue is resolved"
        );
    }

    return steps;
  }

  /**
   * Get impact label
   */
  getImpactLabel(impact) {
    const labels = {
      critical: "high",
      serious: "high",
      moderate: "medium",
      minor: "low",
    };
    return labels[impact] || "medium";
  }

  /**
   * Extract context from issue for code generation
   */
  extractContext(issue) {
    const context = {};
    const element = issue.element || "";

    // Extract attributes from element HTML
    const srcMatch = element.match(/src=["']([^"']+)["']/);
    if (srcMatch) context.src = srcMatch[1];

    const hrefMatch = element.match(/href=["']([^"']+)["']/);
    if (hrefMatch) context.href = hrefMatch[1];

    const idMatch = element.match(/id=["']([^"']+)["']/);
    if (idMatch) context.id = idMatch[1];

    const typeMatch = element.match(/type=["']([^"']+)["']/);
    if (typeMatch) context.type = typeMatch[1];

    // Extract inner content
    const contentMatch = element.match(/>([^<]+)</);
    if (contentMatch) context.content = contentMatch[1].trim();

    // Add issue-specific context
    if (issue.suggestedColors) {
      context.suggestedColor = issue.suggestedColors[0]?.color;
      context.suggestedBg = issue.suggestedColors[0]?.backgroundColor;
    }

    if (issue.ruleId === "heading-skip") {
      const levelMatch = element.match(/<h(\d)/);
      if (levelMatch) {
        context.from = parseInt(levelMatch[1]) - 1;
        context.to = parseInt(levelMatch[1]);
        context.correctLevel = context.from + 1;
      }
      context.text = context.content;
    }

    return context;
  }

  /**
   * Get helpful resources
   */
  getResources(issue) {
    const resources = [];

    if (issue.helpUrl) {
      resources.push({
        title: "Deque University",
        url: issue.helpUrl,
      });
    }

    if (issue.wcagCriteria) {
      resources.push({
        title: `WCAG ${issue.wcagCriteria}`,
        url: `https://www.w3.org/WAI/WCAG21/Understanding/${this.getWcagSlug(
          issue.wcagCriteria
        )}`,
      });
    }

    // Add MDN resources
    const mdnResources = {
      "image-alt-missing":
        "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/img#accessibility_concerns",
      "form-label-missing":
        "https://developer.mozilla.org/en-US/docs/Web/HTML/Element/label",
      "html-lang-missing":
        "https://developer.mozilla.org/en-US/docs/Web/HTML/Global_attributes/lang",
      "aria-required-attr":
        "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA",
    };

    if (mdnResources[issue.ruleId]) {
      resources.push({
        title: "MDN Documentation",
        url: mdnResources[issue.ruleId],
      });
    }

    return resources.slice(0, 3);
  }

  /**
   * Get WCAG slug from criteria
   */
  getWcagSlug(criteria) {
    const slugs = {
      "1.1.1": "non-text-content",
      "1.3.1": "info-and-relationships",
      "1.4.3": "contrast-minimum",
      "2.1.1": "keyboard",
      "2.4.1": "bypass-blocks",
      "2.4.4": "link-purpose-in-context",
      "3.1.1": "language-of-page",
      "4.1.2": "name-role-value",
    };
    return slugs[criteria] || criteria.replace(/\./g, "-");
  }

  /**
   * Group issues by category
   */
  groupByCategory(issues) {
    const categories = {
      perceivable: { count: 0, critical: 0, issues: [] },
      operable: { count: 0, critical: 0, issues: [] },
      understandable: { count: 0, critical: 0, issues: [] },
      robust: { count: 0, critical: 0, issues: [] },
      structure: { count: 0, critical: 0, issues: [] },
    };

    issues.forEach((issue) => {
      const cat = this.mapCategory(issue.category);
      if (categories[cat]) {
        categories[cat].count++;
        if (issue.impact === "critical") categories[cat].critical++;
        categories[cat].issues.push(issue);
      }
    });

    return categories;
  }

  /**
   * Map issue category to WCAG principle
   */
  mapCategory(category) {
    const mapping = {
      perceivable: "perceivable",
      images: "perceivable",
      "color-contrast": "perceivable",
      operable: "operable",
      keyboard: "operable",
      links: "operable",
      "interactive-elements": "operable",
      understandable: "understandable",
      language: "understandable",
      "text-content": "understandable",
      forms: "understandable",
      robust: "robust",
      aria: "robust",
      wcag: "robust",
      "semantic-html": "structure",
      "heading-hierarchy": "structure",
      landmarks: "structure",
      tables: "structure",
    };
    return mapping[category] || "robust";
  }

  /**
   * Calculate effort summary
   */
  calculateEffortSummary(recommendations) {
    const summary = {
      low: { count: 0, items: [] },
      medium: { count: 0, items: [] },
      high: { count: 0, items: [] },
    };

    recommendations.forEach((rec) => {
      const effort = rec.effort || "medium";
      summary[effort].count++;
      summary[effort].items.push(rec.ruleId);
    });

    return {
      ...summary,
      estimatedTime: {
        low: summary.low.count * 5, // 5 min per low effort
        medium: summary.medium.count * 15, // 15 min per medium
        high: summary.high.count * 45, // 45 min per high effort
      },
      totalMinutes:
        summary.low.count * 5 +
        summary.medium.count * 15 +
        summary.high.count * 45,
    };
  }

  /**
   * Get AI-powered context-aware recommendations
   */
  async getAIRecommendations(issues, pageContext = {}) {
    if (!this.openaiClient) {
      return null;
    }

    try {
      const issuesSummary = issues.slice(0, 10).map((i) => ({
        type: i.ruleId,
        impact: i.impact,
        element: i.element?.substring(0, 100),
      }));

      const prompt = `As an accessibility expert, analyze these issues and provide prioritized recommendations:

Page Title: ${pageContext.title || "Unknown"}
Industry: ${pageContext.industry || "General"}
Issues: ${JSON.stringify(issuesSummary)}

Provide recommendations in JSON format:
{
  "overallAssessment": "brief assessment",
  "topPriorities": [
    {"issue": "...", "why": "...", "quickFix": "..."}
  ],
  "groupedActions": {
    "immediate": ["action1", "action2"],
    "shortTerm": ["action1"],
    "longTerm": ["action1"]
  },
  "businessImpact": "impact on users and business"
}`;

      const response = await this.openaiClient.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 600,
        temperature: 0.3,
      });

      const content = response.choices[0]?.message?.content;
      return JSON.parse(content);
    } catch (error) {
      console.error("AI recommendations error:", error);
      return null;
    }
  }

  /**
   * Generate accessibility score improvement plan
   */
  generateImprovementPlan(currentScore, issues) {
    const recommendations = this.generateRecommendations(issues);
    const quickWins = recommendations.quickWins;

    // Calculate potential score improvement
    const potentialImprovement = quickWins.reduce((sum, rec) => {
      if (rec.priority === "critical") return sum + 5;
      if (rec.priority === "serious") return sum + 3;
      return sum + 1;
    }, 0);

    return {
      currentScore,
      targetScore: Math.min(100, currentScore + potentialImprovement),
      potentialImprovement,
      phases: [
        {
          name: "Quick Wins",
          duration: "1-2 days",
          items: quickWins.slice(0, 5),
          expectedImprovement: Math.round(potentialImprovement * 0.6),
        },
        {
          name: "Short-term Fixes",
          duration: "1 week",
          items: recommendations.recommendations
            .filter((r) => r.effort === "medium")
            .slice(0, 5),
          expectedImprovement: Math.round(potentialImprovement * 0.3),
        },
        {
          name: "Long-term Improvements",
          duration: "2-4 weeks",
          items: recommendations.recommendations
            .filter((r) => r.effort === "high")
            .slice(0, 3),
          expectedImprovement: Math.round(potentialImprovement * 0.1),
        },
      ],
      effortSummary: recommendations.effortSummary,
    };
  }
}

module.exports = new RecommendationEngine();
