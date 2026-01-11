const request = require("supertest");
const app = require("../../src/app");

describe("Sanity Check", () => {
  it("should pass", () => {
    expect(true).toBe(true);
  });

  it("GET /health should return 200", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
