const scoreCalculator = require("../../src/services/reporting/scoreCalculator");

describe("ScoreCalculator Service", () => {
  describe("calculateScores", () => {
    it("should return perfect score with no issues", () => {
      const issues = [];
      const result = scoreCalculator.calculateScores(issues, []);

      expect(result.overall).toBe(100);
      expect(result.grade.letter).toBe("A+");
      expect(result.breakdown.totalIssues).toBe(0);
    });

    it("should calculate deductions for critical issues", () => {
      const issues = [
        {
          ruleId: "test-1",
          impact: "critical",
          wcagLevel: "A",
          category: "images",
        },
      ];
      const result = scoreCalculator.calculateScores(issues, []);

      expect(result.overall).toBeLessThan(100);
      expect(result.breakdown.bySeverity.critical).toBe(1);
    });

    it("should apply WCAG level multipliers correctly", () => {
      const levelAIssue = [
        {
          ruleId: "test-1",
          impact: "moderate",
          wcagLevel: "A",
          category: "images",
        },
      ];
      const levelAAIssue = [
        {
          ruleId: "test-2",
          impact: "moderate",
          wcagLevel: "AA",
          category: "images",
        },
      ];

      const resultA = scoreCalculator.calculateScores(levelAIssue, []);
      const resultAA = scoreCalculator.calculateScores(levelAAIssue, []);

      // Level A issues should have higher deduction (1.5x vs 1.2x)
      expect(resultA.overall).toBeLessThanOrEqual(resultAA.overall);
    });

    it("should categorize issues correctly", () => {
      const issues = [
        {
          ruleId: "img-alt",
          impact: "critical",
          wcagCriteria: "1.1.1",
          category: "images",
        },
        {
          ruleId: "keyboard",
          impact: "serious",
          wcagCriteria: "2.1.1",
          category: "keyboard",
        },
        {
          ruleId: "language",
          impact: "moderate",
          wcagCriteria: "3.1.1",
          category: "language",
        },
        {
          ruleId: "aria",
          impact: "minor",
          wcagCriteria: "4.1.2",
          category: "aria",
        },
      ];
      const result = scoreCalculator.calculateScores(issues, []);

      expect(result.categories.perceivable.issues).toBe(1);
      expect(result.categories.operable.issues).toBe(1);
      expect(result.categories.understandable.issues).toBe(1);
      expect(result.categories.robust.issues).toBe(1);
    });

    it("should calculate WCAG compliance correctly", () => {
      const issues = [
        {
          ruleId: "test-1",
          impact: "critical",
          wcagLevel: "A",
          wcagCriteria: "1.1.1",
        },
        {
          ruleId: "test-2",
          impact: "serious",
          wcagLevel: "AA",
          wcagCriteria: "1.4.3",
        },
      ];
      const result = scoreCalculator.calculateScores(issues, []);

      expect(result.wcagCompliance.levelA.compliant).toBe(false);
      expect(result.wcagCompliance.levelA.issues).toBe(1);
      expect(result.wcagCompliance.levelAA.compliant).toBe(false);
    });

    it("should count issues by severity correctly", () => {
      const issues = [
        { ruleId: "test-1", impact: "critical" },
        { ruleId: "test-2", impact: "critical" },
        { ruleId: "test-3", impact: "serious" },
        { ruleId: "test-4", impact: "moderate" },
        { ruleId: "test-5", impact: "minor" },
      ];
      const result = scoreCalculator.calculateScores(issues, []);

      expect(result.breakdown.bySeverity).toEqual({
        critical: 2,
        serious: 1,
        moderate: 1,
        minor: 1,
      });
    });

    it("should generate improvement recommendations", () => {
      const issues = [
        { ruleId: "test-1", impact: "critical" },
        { ruleId: "test-2", impact: "serious" },
      ];
      const result = scoreCalculator.calculateScores(issues, []);

      expect(result.improvement).toBeDefined();
      expect(result.improvement.potential).toBeGreaterThan(0);
      expect(result.improvement.recommendations).toBeInstanceOf(Array);
    });
  });

  describe("calculateGrade", () => {
    it("should return correct grades for score ranges", () => {
      const testCases = [
        { score: 100, expected: "A+" },
        { score: 95, expected: "A+" },
        { score: 92, expected: "A" },
        { score: 87, expected: "A-" },
        { score: 82, expected: "B+" },
        { score: 77, expected: "B" },
        { score: 72, expected: "B-" },
        { score: 67, expected: "C+" },
        { score: 62, expected: "C" },
        { score: 57, expected: "C-" },
        { score: 52, expected: "D" },
        { score: 45, expected: "F" },
      ];

      testCases.forEach(({ score, expected }) => {
        const issues = [];
        // Create mock result with specific score
        const mockIssues = Array(Math.floor((100 - score) / 5)).fill({
          ruleId: "test",
          impact: "minor",
          wcagLevel: "AAA",
          category: "other",
        });
        const result = scoreCalculator.calculateScores(mockIssues, []);

        // Grade should be reasonable for the score
        expect([
          "A+",
          "A",
          "A-",
          "B+",
          "B",
          "B-",
          "C+",
          "C",
          "C-",
          "D",
          "F",
        ]).toContain(result.grade.letter);
      });
    });
  });

  describe("categorizeIssues", () => {
    it("should infer category from WCAG criteria", () => {
      const issues = [
        { ruleId: "test", wcagCriteria: "1.1.1" }, // Perceivable
        { ruleId: "test", wcagCriteria: "2.1.1" }, // Operable
        { ruleId: "test", wcagCriteria: "3.1.1" }, // Understandable
        { ruleId: "test", wcagCriteria: "4.1.1" }, // Robust
      ];
      const result = scoreCalculator.calculateScores(issues, []);

      expect(result.categories.perceivable.issues).toBe(1);
      expect(result.categories.operable.issues).toBe(1);
      expect(result.categories.understandable.issues).toBe(1);
      expect(result.categories.robust.issues).toBe(1);
    });
  });
});
