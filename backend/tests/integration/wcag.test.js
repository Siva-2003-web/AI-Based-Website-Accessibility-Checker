const request = require("supertest");
const app = require("../../src/app");

describe("WCAG Reference API Endpoints", () => {
  describe("GET /api/wcag", () => {
    it("should return all WCAG criteria", async () => {
      const res = await request(app).get("/api/wcag").expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThan(0);
      expect(res.body.data).toBeInstanceOf(Array);
    });

    it("should filter by level when provided", async () => {
      const res = await request(app)
        .get("/api/wcag")
        .query({ level: "A" })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.every((c) => c.level === "A")).toBe(true);
    });

    it("should filter by principle when provided", async () => {
      const res = await request(app)
        .get("/api/wcag")
        .query({ principle: "perceivable" })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.every((c) => c.principle === "Perceivable")).toBe(
        true
      );
    });

    it("should search criteria when query provided", async () => {
      const res = await request(app)
        .get("/api/wcag")
        .query({ search: "contrast" })
        .expect(200);

      expect(res.body.success).toBe(true);
      // Should find contrast-related criteria
      expect(
        res.body.data.some(
          (c) =>
            c.title.toLowerCase().includes("contrast") ||
            c.description.toLowerCase().includes("contrast")
        )
      ).toBe(true);
    });
  });

  describe("GET /api/wcag/:criterion", () => {
    it("should return specific criterion", async () => {
      const res = await request(app).get("/api/wcag/1.1.1").expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.id).toBe("1.1.1");
      expect(res.body.data.title).toBe("Non-text Content");
      expect(res.body.data.level).toBe("A");
    });

    it("should include techniques and examples", async () => {
      const res = await request(app).get("/api/wcag/1.1.1").expect(200);

      expect(res.body.data.techniques).toBeInstanceOf(Array);
      expect(res.body.data.examples).toBeInstanceOf(Array);
      expect(res.body.data.commonFails).toBeInstanceOf(Array);
    });

    it("should return 404 for non-existent criterion", async () => {
      const res = await request(app).get("/api/wcag/9.9.9").expect(404);

      expect(res.body.success).toBe(false);
    });

    it("should validate criterion format", async () => {
      const res = await request(app)
        .get("/api/wcag/invalid-format")
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/wcag/level/:level", () => {
    it("should return criteria for Level A", async () => {
      const res = await request(app).get("/api/wcag/level/A").expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.level).toBe("A");
      expect(res.body.data.every((c) => c.level === "A")).toBe(true);
    });

    it("should return criteria for Level AA", async () => {
      const res = await request(app).get("/api/wcag/level/AA").expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.level).toBe("AA");
    });

    it("should reject invalid levels", async () => {
      const res = await request(app).get("/api/wcag/level/AAAA").expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/wcag/principle/:principle", () => {
    it("should return perceivable criteria", async () => {
      const res = await request(app)
        .get("/api/wcag/principle/perceivable")
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.every((c) => c.id.startsWith("1."))).toBe(true);
    });

    it("should return operable criteria", async () => {
      const res = await request(app)
        .get("/api/wcag/principle/operable")
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.every((c) => c.id.startsWith("2."))).toBe(true);
    });

    it("should reject invalid principles", async () => {
      const res = await request(app)
        .get("/api/wcag/principle/invalid")
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/wcag/search", () => {
    it("should search for criteria", async () => {
      const res = await request(app)
        .get("/api/wcag/search")
        .query({ q: "keyboard" })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it("should require minimum query length", async () => {
      const res = await request(app)
        .get("/api/wcag/search")
        .query({ q: "a" })
        .expect(400);

      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/wcag/stats", () => {
    it("should return WCAG statistics", async () => {
      const res = await request(app).get("/api/wcag/stats").expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.total).toBeGreaterThan(0);
      expect(res.body.data.byLevel).toBeDefined();
      expect(res.body.data.byPrinciple).toBeDefined();
    });
  });
});
