const request = require("supertest");
const mongoose = require("mongoose");
const app = require("../../src/app");
const { AuditResult } = require("../../src/models");

describe("Comparison API Endpoints", () => {
  let audit1, audit2, audit3;

  beforeAll(async () => {
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI);
    }
  });

  beforeEach(async () => {
    // Clear audits
    await AuditResult.deleteMany({});

    // Create test audits sequence for same URL
    audit1 = await AuditResult.create({
      auditId: "audit-1",
      url: "https://example.com",
      status: "completed",
      score: 70,
      createdAt: new Date("2023-01-01"),
      issues: [
        { ruleId: "rule-1", impact: "critical" },
        { ruleId: "rule-2", impact: "serious" },
      ],
    });

    audit2 = await AuditResult.create({
      auditId: "audit-2",
      url: "https://example.com",
      status: "completed",
      score: 80,
      createdAt: new Date("2023-01-02"),
      issues: [
        { ruleId: "rule-1", impact: "critical" }, // rule-2 fixed
      ],
    });

    audit3 = await AuditResult.create({
      auditId: "audit-3",
      url: "https://example.com",
      status: "completed",
      score: 90,
      createdAt: new Date("2023-01-03"),
      issues: [], // rule-1 fixed
    });
  });

  afterEach(async () => {
    await AuditResult.deleteMany({});
  });

  describe("GET /api/compare", () => {
    it("should compare multiple audits", async () => {
      const res = await request(app)
        .get("/api/compare")
        .query({ reports: "audit-1,audit-2,audit-3" })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.audits.length).toBe(3);
      expect(res.body.data.summary.trend).toBeDefined();
    });

    it("should require at least 2 audits", async () => {
      const res = await request(app)
        .get("/api/compare")
        .query({ reports: "audit-1" })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/compare/:id1/:id2", () => {
    it("should compare two specific audits details", async () => {
      const res = await request(app)
        .get("/api/compare/audit-1/audit-2")
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.changes.scoreChange).toBe(10); // 80 - 70
      expect(res.body.data.changes.fixedIssues.length).toBe(1);
    });
  });

  describe("GET /api/history", () => {
    it("should return audit history for a URL", async () => {
      const res = await request(app)
        .get("/api/history")
        .query({ url: "https://example.com" })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.history.length).toBe(3);
      expect(res.body.data.summary.totalAudits).toBe(3);
      // Audit 3 is latest (highest score 90)
      expect(res.body.data.summary.highestScore).toBe(90);
    });

    it("should return empty history for unseen URL", async () => {
      const res = await request(app)
        .get("/api/history")
        .query({ url: "https://never-audited.com" })
        .expect(200);

      expect(res.body.data.history.length).toBe(0);
    });

    it("should validate URL parameter", async () => {
      const res = await request(app)
        .get("/api/history")
        .query({ url: "invalid-url" })
        .expect(400); // Validation middleware should catch this
    });
  });
});
