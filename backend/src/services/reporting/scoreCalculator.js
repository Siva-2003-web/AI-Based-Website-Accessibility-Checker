/**
 * Comprehensive Score Calculator Service
 * Weighted scoring system with WCAG compliance and category breakdowns
 */
class ScoreCalculator {
  constructor() {
    // Severity weights (out of 100)
    this.severityWeights = {
      critical: 25,
      serious: 15,
      moderate: 8,
      minor: 3,
    };

    // WCAG level multipliers
    this.wcagMultipliers = {
      A: 1.5, // Level A issues are most important
      AA: 1.2, // Level AA next
      AAA: 0.8, // Level AAA nice to have
    };

    // Category weights for overall score
    this.categoryWeights = {
      perceivable: 0.3,
      operable: 0.3,
      understandable: 0.2,
      robust: 0.2,
    };

    // Sub-category weights within each principle
    this.subCategoryWeights = {
      perceivable: {
        "text-alternatives": 0.35,
        "color-contrast": 0.3,
        "time-based-media": 0.15,
        adaptable: 0.2,
      },
      operable: {
        keyboard: 0.35,
        "focus-management": 0.25,
        navigation: 0.25,
        timing: 0.15,
      },
      understandable: {
        readable: 0.35,
        predictable: 0.3,
        "input-assistance": 0.35,
      },
      robust: {
        compatible: 0.5,
        parsing: 0.5,
      },
    };
  }

  /**
   * Calculate comprehensive scores from all issues
   */
  calculateScores(issues, passedChecks = [], options = {}) {
    // Category-specific issues
    const categorizedIssues = this.categorizeIssues(issues);

    // Calculate deductions
    const deductions = this.calculateDeductions(issues);

    // Calculate category scores
    const categoryScores = this.calculateCategoryScores(
      categorizedIssues,
      passedChecks
    );

    // Calculate WCAG compliance
    const wcagCompliance = this.calculateWCagCompliance(issues);

    // Calculate overall score
    const overallScore = this.calculateOverallScore(categoryScores, deductions);

    // Calculate grade
    const grade = this.calculateGrade(overallScore);

    return {
      overall: overallScore,
      grade,
      categories: categoryScores,
      wcagCompliance,
      deductions,
      breakdown: {
        totalIssues: issues.length,
        totalPassed: passedChecks.length,
        bySeverity: this.countBySeverity(issues),
        byLevel: this.countByLevel(issues),
      },
      improvement: this.calculateImprovementPotential(issues, overallScore),
    };
  }

  /**
   * Categorize issues by WCAG principle
   */
  categorizeIssues(issues) {
    const categories = {
      perceivable: [],
      operable: [],
      understandable: [],
      robust: [],
    };

    const categoryMapping = {
      // Perceivable
      images: "perceivable",
      "color-contrast": "perceivable",
      "text-alternatives": "perceivable",
      captions: "perceivable",
      sensory: "perceivable",
      // Operable
      keyboard: "operable",
      focus: "operable",
      navigation: "operable",
      links: "operable",
      timing: "operable",
      "interactive-elements": "operable",
      // Understandable
      language: "understandable",
      readable: "understandable",
      "text-content": "understandable",
      forms: "understandable",
      "input-assistance": "understandable",
      predictable: "understandable",
      // Robust
      aria: "robust",
      parsing: "robust",
      compatibility: "robust",
      wcag: "robust",
    };

    issues.forEach((issue) => {
      const cat = issue.category?.toLowerCase() || "";
      const principle = categoryMapping[cat] || this.inferCategory(issue);
      if (categories[principle]) {
        categories[principle].push(issue);
      }
    });

    return categories;
  }

  /**
   * Infer category from WCAG criteria
   */
  inferCategory(issue) {
    const criteria = issue.wcagCriteria || "";
    if (criteria.startsWith("1.")) return "perceivable";
    if (criteria.startsWith("2.")) return "operable";
    if (criteria.startsWith("3.")) return "understandable";
    if (criteria.startsWith("4.")) return "robust";
    return "robust"; // Default
  }

  /**
   * Calculate deductions based on issues
   */
  calculateDeductions(issues) {
    let totalDeduction = 0;
    const deductionDetails = [];

    issues.forEach((issue) => {
      let deduction = this.severityWeights[issue.impact] || 5;

      // Apply WCAG level multiplier
      const multiplier = this.wcagMultipliers[issue.wcagLevel] || 1;
      deduction *= multiplier;

      // Cap individual deduction
      deduction = Math.min(deduction, 30);

      totalDeduction += deduction;

      deductionDetails.push({
        ruleId: issue.ruleId,
        impact: issue.impact,
        wcagLevel: issue.wcagLevel,
        deduction: Math.round(deduction * 10) / 10,
      });
    });

    // Diminishing returns for excessive issues
    if (totalDeduction > 100) {
      totalDeduction = 100 - 100 / (1 + (totalDeduction - 100) / 100);
    }

    return {
      total: Math.min(100, Math.round(totalDeduction)),
      details: deductionDetails.slice(0, 20),
      bySeverity: {
        critical:
          issues.filter((i) => i.impact === "critical").length *
          this.severityWeights.critical,
        serious:
          issues.filter((i) => i.impact === "serious").length *
          this.severityWeights.serious,
        moderate:
          issues.filter((i) => i.impact === "moderate").length *
          this.severityWeights.moderate,
        minor:
          issues.filter((i) => i.impact === "minor").length *
          this.severityWeights.minor,
      },
    };
  }

  /**
   * Calculate category scores
   */
  calculateCategoryScores(categorizedIssues, passedChecks) {
    const scores = {};

    for (const [category, issues] of Object.entries(categorizedIssues)) {
      let score = 100;

      // Calculate deductions for this category
      issues.forEach((issue) => {
        let deduction = this.severityWeights[issue.impact] || 5;
        deduction *= this.wcagMultipliers[issue.wcagLevel] || 1;
        score -= deduction;
      });

      // Bonus for passed checks
      const categoryPassed = passedChecks.filter(
        (p) => this.inferCategory({ wcagCriteria: p.criteria }) === category
      ).length;
      score += Math.min(5, categoryPassed);

      scores[category] = {
        score: Math.max(0, Math.min(100, Math.round(score))),
        issues: issues.length,
        critical: issues.filter((i) => i.impact === "critical").length,
        serious: issues.filter((i) => i.impact === "serious").length,
      };
    }

    return scores;
  }

  /**
   * Calculate WCAG compliance levels
   */
  calculateWCagCompliance(issues) {
    const levelACriteria = new Set();
    const levelAACriteria = new Set();
    const levelAAACriteria = new Set();

    issues.forEach((issue) => {
      if (issue.wcagLevel === "A") levelACriteria.add(issue.wcagCriteria);
      if (issue.wcagLevel === "AA") levelAACriteria.add(issue.wcagCriteria);
      if (issue.wcagLevel === "AAA") levelAAACriteria.add(issue.wcagCriteria);
    });

    const levelAIssues = issues.filter((i) => i.wcagLevel === "A").length;
    const levelAAIssues = issues.filter((i) => i.wcagLevel === "AA").length;
    const levelAAAIssues = issues.filter((i) => i.wcagLevel === "AAA").length;

    return {
      levelA: {
        compliant: levelAIssues === 0,
        issues: levelAIssues,
        failingCriteria: [...levelACriteria],
        score: Math.max(0, 100 - levelAIssues * 10),
      },
      levelAA: {
        compliant: levelAIssues === 0 && levelAAIssues === 0,
        issues: levelAAIssues,
        failingCriteria: [...levelAACriteria],
        score: Math.max(0, 100 - (levelAIssues * 10 + levelAAIssues * 8)),
      },
      levelAAA: {
        compliant:
          levelAIssues === 0 && levelAAIssues === 0 && levelAAAIssues === 0,
        issues: levelAAAIssues,
        failingCriteria: [...levelAAACriteria],
        score: Math.max(
          0,
          100 - (levelAIssues * 10 + levelAAIssues * 8 + levelAAAIssues * 5)
        ),
      },
      targetLevel:
        levelAIssues === 0 ? (levelAAIssues === 0 ? "AAA" : "AA") : "A",
    };
  }

  /**
   * Calculate overall score
   */
  calculateOverallScore(categoryScores, deductions) {
    let weightedSum = 0;
    let weightTotal = 0;

    for (const [category, weight] of Object.entries(this.categoryWeights)) {
      if (categoryScores[category]) {
        weightedSum += categoryScores[category].score * weight;
        weightTotal += weight;
      }
    }

    const categoryAverage = weightTotal > 0 ? weightedSum / weightTotal : 100;

    // Combine with deduction-based score
    const deductionScore = 100 - deductions.total;

    // Final score is weighted average
    const finalScore = Math.round(categoryAverage * 0.6 + deductionScore * 0.4);

    return Math.max(0, Math.min(100, finalScore));
  }

  /**
   * Calculate letter grade
   */
  calculateGrade(score) {
    if (score >= 95) return { letter: "A+", description: "Excellent" };
    if (score >= 90) return { letter: "A", description: "Very Good" };
    if (score >= 85) return { letter: "A-", description: "Good" };
    if (score >= 80) return { letter: "B+", description: "Above Average" };
    if (score >= 75) return { letter: "B", description: "Average" };
    if (score >= 70) return { letter: "B-", description: "Below Average" };
    if (score >= 65) return { letter: "C+", description: "Fair" };
    if (score >= 60) return { letter: "C", description: "Needs Improvement" };
    if (score >= 55) return { letter: "C-", description: "Poor" };
    if (score >= 50) return { letter: "D", description: "Very Poor" };
    return { letter: "F", description: "Failing" };
  }

  /**
   * Count issues by severity
   */
  countBySeverity(issues) {
    return {
      critical: issues.filter((i) => i.impact === "critical").length,
      serious: issues.filter((i) => i.impact === "serious").length,
      moderate: issues.filter((i) => i.impact === "moderate").length,
      minor: issues.filter((i) => i.impact === "minor").length,
    };
  }

  /**
   * Count issues by WCAG level
   */
  countByLevel(issues) {
    return {
      A: issues.filter((i) => i.wcagLevel === "A").length,
      AA: issues.filter((i) => i.wcagLevel === "AA").length,
      AAA: issues.filter((i) => i.wcagLevel === "AAA").length,
    };
  }

  /**
   * Calculate improvement potential
   */
  calculateImprovementPotential(issues, currentScore) {
    // Calculate how much score could improve by fixing issues
    const criticalFixes = issues.filter((i) => i.impact === "critical").length;
    const seriousFixes = issues.filter((i) => i.impact === "serious").length;

    const potentialGain = Math.min(
      100 - currentScore,
      criticalFixes * 15 + seriousFixes * 8
    );

    return {
      potential: potentialGain,
      targetScore: Math.min(100, currentScore + potentialGain),
      quickWinGain: Math.min(potentialGain, criticalFixes * 10),
      recommendations: this.generateScoreRecommendations(currentScore, issues),
    };
  }

  /**
   * Generate recommendations for score improvement
   */
  generateScoreRecommendations(currentScore, issues) {
    const recommendations = [];

    if (currentScore < 60) {
      recommendations.push("Focus on fixing all critical issues first");
      recommendations.push("Ensure all images have alt text");
      recommendations.push("Add proper form labels");
    } else if (currentScore < 80) {
      recommendations.push("Address serious accessibility barriers");
      recommendations.push("Improve color contrast ratios");
      recommendations.push("Enhance keyboard navigation");
    } else {
      recommendations.push("Fine-tune remaining issues for excellence");
      recommendations.push(
        "Consider AAA compliance for enhanced accessibility"
      );
    }

    return recommendations;
  }
}

module.exports = new ScoreCalculator();
