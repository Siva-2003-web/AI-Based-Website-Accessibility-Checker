const { AuditResult } = require("../models");
const { scoreCalculator } = require("./reporting");

/**
 * Audit Comparison Service
 * Compare multiple audits and track improvement/regression
 */
class ComparisonService {
  /**
   * Compare multiple audits
   */
  async compareAudits(auditIds, options = {}) {
    // Fetch all audits
    const audits = await AuditResult.find({
      auditId: { $in: auditIds },
    }).sort({ createdAt: 1 });

    if (audits.length < 2) {
      throw new Error("At least 2 audits required for comparison");
    }

    // Calculate scores for each audit
    const auditData = audits.map((audit) => {
      const scores = scoreCalculator.calculateScores(audit.issues, []);
      return {
        auditId: audit.auditId,
        url: audit.url,
        createdAt: audit.createdAt,
        overallScore: scores.overall,
        grade: scores.grade,
        totalIssues: audit.issues.length,
        categories: scores.categories,
        wcagCompliance: scores.wcagCompliance,
        issues: audit.issues,
      };
    });

    // Calculate baseline (first audit)
    const baseline = auditData[0];
    const latest = auditData[auditData.length - 1];

    // Generate comparison data
    const comparison = {
      audits: auditData.map((a) => ({
        auditId: a.auditId,
        url: a.url,
        date: a.createdAt,
        score: a.overallScore,
        grade: a.grade,
        issues: a.totalIssues,
      })),

      summary: {
        baselineDate: baseline.createdAt,
        latestDate: latest.createdAt,
        scoreChange: latest.overallScore - baseline.overallScore,
        issueChange: latest.totalIssues - baseline.totalIssues,
        improved: latest.overallScore > baseline.overallScore,
        trend: this.calculateTrend(auditData),
      },

      scoreProgression: auditData.map((a) => ({
        date: a.createdAt,
        score: a.overallScore,
        issues: a.totalIssues,
      })),

      categoryComparison: this.compareCategoryScores(auditData),
      issueAnalysis: this.analyzeIssueChanges(auditData),
      complianceProgress: this.compareCompliance(auditData),
      recommendations: this.generateComparisonRecommendations(auditData),
    };

    return comparison;
  }

  /**
   * Compare two audits specifically
   */
  async compareTwoAudits(auditId1, auditId2) {
    const [audit1, audit2] = await Promise.all([
      AuditResult.findOne({ auditId: auditId1 }),
      AuditResult.findOne({ auditId: auditId2 }),
    ]);

    if (!audit1 || !audit2) {
      throw new Error("One or both audits not found");
    }

    const scores1 = scoreCalculator.calculateScores(audit1.issues, []);
    const scores2 = scoreCalculator.calculateScores(audit2.issues, []);

    // Determine which is older/newer
    const isAudit1Older =
      new Date(audit1.createdAt) < new Date(audit2.createdAt);
    const older = isAudit1Older
      ? { audit: audit1, scores: scores1 }
      : { audit: audit2, scores: scores2 };
    const newer = isAudit1Older
      ? { audit: audit2, scores: scores2 }
      : { audit: audit1, scores: scores1 };

    return {
      before: {
        auditId: older.audit.auditId,
        url: older.audit.url,
        date: older.audit.createdAt,
        score: older.scores.overall,
        grade: older.scores.grade,
        totalIssues: older.audit.issues.length,
        categories: older.scores.categories,
      },
      after: {
        auditId: newer.audit.auditId,
        url: newer.audit.url,
        date: newer.audit.createdAt,
        score: newer.scores.overall,
        grade: newer.scores.grade,
        totalIssues: newer.audit.issues.length,
        categories: newer.scores.categories,
      },
      changes: {
        scoreChange: newer.scores.overall - older.scores.overall,
        scorePercentChange: Math.round(
          ((newer.scores.overall - older.scores.overall) /
            older.scores.overall) *
            100
        ),
        issueChange: newer.audit.issues.length - older.audit.issues.length,
        gradeChange: this.compareGrades(
          older.scores.grade.letter,
          newer.scores.grade.letter
        ),
        improved: newer.scores.overall > older.scores.overall,
        categoryChanges: this.calculateCategoryChanges(
          older.scores.categories,
          newer.scores.categories
        ),
        fixedIssues: this.findFixedIssues(
          older.audit.issues,
          newer.audit.issues
        ),
        newIssues: this.findNewIssues(older.audit.issues, newer.audit.issues),
        persistingIssues: this.findPersistingIssues(
          older.audit.issues,
          newer.audit.issues
        ),
      },
      insights: this.generateInsights(older, newer),
    };
  }

  /**
   * Get audit history for a URL
   */
  async getAuditHistory(url, options = {}) {
    const limit = options.limit || 10;

    const audits = await AuditResult.find({ url })
      .sort({ createdAt: -1 })
      .limit(limit);

    if (audits.length === 0) {
      return { url, history: [], summary: null };
    }

    const history = audits.map((audit) => {
      const scores = scoreCalculator.calculateScores(audit.issues, []);
      return {
        auditId: audit.auditId,
        date: audit.createdAt,
        score: scores.overall,
        grade: scores.grade,
        totalIssues: audit.issues.length,
        criticalIssues: audit.issues.filter((i) => i.impact === "critical")
          .length,
      };
    });

    // Calculate summary
    const scores = history.map((h) => h.score);
    const summary = {
      url,
      totalAudits: history.length,
      averageScore: Math.round(
        scores.reduce((a, b) => a + b, 0) / scores.length
      ),
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      latestScore: history[0].score,
      trend: this.calculateTrend(history.reverse()),
      firstAuditDate: history[history.length - 1]?.date,
      latestAuditDate: history[0]?.date,
    };

    return { url, history, summary };
  }

  /**
   * Calculate trend from audit data
   */
  calculateTrend(auditData) {
    if (auditData.length < 2) return "stable";

    const scores = auditData.map((a) => a.score || a.overallScore);
    const first = scores[0];
    const last = scores[scores.length - 1];
    const change = last - first;

    if (change > 10) return "improving";
    if (change > 0) return "slightly-improving";
    if (change < -10) return "declining";
    if (change < 0) return "slightly-declining";
    return "stable";
  }

  /**
   * Compare category scores
   */
  compareCategoryScores(auditData) {
    const categories = ["perceivable", "operable", "understandable", "robust"];
    const comparison = {};

    categories.forEach((cat) => {
      const scores = auditData.map((a) => a.categories[cat]?.score || 0);
      comparison[cat] = {
        scores,
        change: scores[scores.length - 1] - scores[0],
        trend: this.calculateTrend(scores.map((s) => ({ score: s }))),
      };
    });

    return comparison;
  }

  /**
   * Analyze issue changes between audits
   */
  analyzeIssueChanges(auditData) {
    if (auditData.length < 2) return null;

    const first = auditData[0];
    const last = auditData[auditData.length - 1];

    const firstRuleIds = new Set(first.issues.map((i) => i.ruleId));
    const lastRuleIds = new Set(last.issues.map((i) => i.ruleId));

    const fixed = [...firstRuleIds].filter((id) => !lastRuleIds.has(id));
    const newIssues = [...lastRuleIds].filter((id) => !firstRuleIds.has(id));
    const persisting = [...firstRuleIds].filter((id) => lastRuleIds.has(id));

    return {
      fixed: {
        count: fixed.length,
        ruleIds: fixed,
      },
      new: {
        count: newIssues.length,
        ruleIds: newIssues,
      },
      persisting: {
        count: persisting.length,
        ruleIds: persisting,
      },
      bySeverity: {
        critical: {
          before: first.issues.filter((i) => i.impact === "critical").length,
          after: last.issues.filter((i) => i.impact === "critical").length,
        },
        serious: {
          before: first.issues.filter((i) => i.impact === "serious").length,
          after: last.issues.filter((i) => i.impact === "serious").length,
        },
        moderate: {
          before: first.issues.filter((i) => i.impact === "moderate").length,
          after: last.issues.filter((i) => i.impact === "moderate").length,
        },
        minor: {
          before: first.issues.filter((i) => i.impact === "minor").length,
          after: last.issues.filter((i) => i.impact === "minor").length,
        },
      },
    };
  }

  /**
   * Compare WCAG compliance
   */
  compareCompliance(auditData) {
    if (auditData.length < 2) return null;

    const first = auditData[0];
    const last = auditData[auditData.length - 1];

    return {
      levelA: {
        before: first.wcagCompliance.levelA,
        after: last.wcagCompliance.levelA,
        improved:
          last.wcagCompliance.levelA.issues <
          first.wcagCompliance.levelA.issues,
      },
      levelAA: {
        before: first.wcagCompliance.levelAA,
        after: last.wcagCompliance.levelAA,
        improved:
          last.wcagCompliance.levelAA.issues <
          first.wcagCompliance.levelAA.issues,
      },
    };
  }

  /**
   * Calculate category changes
   */
  calculateCategoryChanges(oldCategories, newCategories) {
    const changes = {};

    for (const category of Object.keys(oldCategories)) {
      if (newCategories[category]) {
        changes[category] = {
          scoreChange:
            newCategories[category].score - oldCategories[category].score,
          issueChange:
            newCategories[category].issues - oldCategories[category].issues,
        };
      }
    }

    return changes;
  }

  /**
   * Find fixed issues
   */
  findFixedIssues(oldIssues, newIssues) {
    const newRuleIds = new Set(newIssues.map((i) => i.ruleId));
    return oldIssues
      .filter((i) => !newRuleIds.has(i.ruleId))
      .map((i) => ({ ruleId: i.ruleId, title: i.title, impact: i.impact }));
  }

  /**
   * Find new issues
   */
  findNewIssues(oldIssues, newIssues) {
    const oldRuleIds = new Set(oldIssues.map((i) => i.ruleId));
    return newIssues
      .filter((i) => !oldRuleIds.has(i.ruleId))
      .map((i) => ({ ruleId: i.ruleId, title: i.title, impact: i.impact }));
  }

  /**
   * Find persisting issues
   */
  findPersistingIssues(oldIssues, newIssues) {
    const oldRuleIds = new Set(oldIssues.map((i) => i.ruleId));
    return newIssues
      .filter((i) => oldRuleIds.has(i.ruleId))
      .map((i) => ({ ruleId: i.ruleId, title: i.title, impact: i.impact }));
  }

  /**
   * Compare grades
   */
  compareGrades(oldGrade, newGrade) {
    const gradeOrder = [
      "F",
      "D",
      "C-",
      "C",
      "C+",
      "B-",
      "B",
      "B+",
      "A-",
      "A",
      "A+",
    ];
    const oldIndex = gradeOrder.indexOf(oldGrade);
    const newIndex = gradeOrder.indexOf(newGrade);

    if (newIndex > oldIndex) return "improved";
    if (newIndex < oldIndex) return "declined";
    return "unchanged";
  }

  /**
   * Generate insights from comparison
   */
  generateInsights(older, newer) {
    const insights = [];
    const scoreChange = newer.scores.overall - older.scores.overall;
    const issueChange = newer.audit.issues.length - older.audit.issues.length;

    if (scoreChange > 15) {
      insights.push({
        type: "positive",
        message: `Excellent progress! Score improved by ${scoreChange} points.`,
      });
    } else if (scoreChange > 5) {
      insights.push({
        type: "positive",
        message: `Good improvement of ${scoreChange} points in accessibility score.`,
      });
    } else if (scoreChange < -10) {
      insights.push({
        type: "negative",
        message: `Score declined by ${Math.abs(
          scoreChange
        )} points. Review recent changes.`,
      });
    }

    if (issueChange < -5) {
      insights.push({
        type: "positive",
        message: `Resolved ${Math.abs(issueChange)} accessibility issues.`,
      });
    } else if (issueChange > 5) {
      insights.push({
        type: "warning",
        message: `${issueChange} new issues introduced. Review recent changes.`,
      });
    }

    // Check critical issues
    const oldCritical = older.audit.issues.filter(
      (i) => i.impact === "critical"
    ).length;
    const newCritical = newer.audit.issues.filter(
      (i) => i.impact === "critical"
    ).length;

    if (newCritical === 0 && oldCritical > 0) {
      insights.push({
        type: "positive",
        message: "All critical issues have been resolved!",
      });
    } else if (newCritical > oldCritical) {
      insights.push({
        type: "negative",
        message: `${newCritical - oldCritical} new critical issues detected.`,
      });
    }

    return insights;
  }

  /**
   * Generate comparison recommendations
   */
  generateComparisonRecommendations(auditData) {
    const latest = auditData[auditData.length - 1];
    const recommendations = [];

    // Based on persisting issues
    const persistingCritical = latest.issues.filter(
      (i) => i.impact === "critical"
    );
    if (persistingCritical.length > 0) {
      recommendations.push({
        priority: "high",
        message: `${
          persistingCritical.length
        } critical issues persist across audits. Prioritize fixing: ${persistingCritical
          .slice(0, 3)
          .map((i) => i.title)
          .join(", ")}`,
      });
    }

    // Based on score
    if (latest.overallScore < 70) {
      recommendations.push({
        priority: "high",
        message:
          "Score below 70. Focus on addressing critical and serious issues first.",
      });
    }

    // Based on categories
    for (const [cat, data] of Object.entries(latest.categories)) {
      if (data.score < 60) {
        recommendations.push({
          priority: "medium",
          message: `${
            cat.charAt(0).toUpperCase() + cat.slice(1)
          } category needs attention (score: ${data.score}).`,
        });
      }
    }

    return recommendations;
  }
}

module.exports = new ComparisonService();
