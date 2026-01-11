const {
  validateUrlSecurity,
  sanitizeUrl,
  validateFileUpload,
  sanitize,
  deepSanitize,
  isPrivateIP,
} = require("../../src/middleware/security");

describe("Security Middleware", () => {
  describe("validateUrlSecurity", () => {
    it("should accept valid HTTPS URLs", async () => {
      const result = await validateUrlSecurity("https://example.com");
      expect(result.valid).toBe(true);
    });

    it("should accept valid HTTP URLs", async () => {
      const result = await validateUrlSecurity("http://example.com");
      expect(result.valid).toBe(true);
    });

    it("should reject localhost URLs", async () => {
      const result = await validateUrlSecurity("http://localhost:3000");
      expect(result.valid).toBe(false);
      expect(result.errors).toContain(
        "URL hostname is blocked for security reasons."
      );
    });

    it("should reject 127.0.0.1", async () => {
      const result = await validateUrlSecurity("http://127.0.0.1");
      expect(result.valid).toBe(false);
    });

    it("should reject private IP ranges", async () => {
      const privateIPs = [
        "http://10.0.0.1",
        "http://192.168.1.1",
        "http://172.16.0.1",
      ];

      for (const url of privateIPs) {
        const result = await validateUrlSecurity(url);
        expect(result.valid).toBe(false);
      }
    });

    it("should reject non-HTTP protocols", async () => {
      const invalidUrls = [
        "ftp://example.com",
        "file:///etc/passwd",
        "javascript:alert(1)",
      ];

      for (const url of invalidUrls) {
        const result = await validateUrlSecurity(url);
        expect(result.valid).toBe(false);
      }
    });

    it("should reject AWS metadata endpoint", async () => {
      const result = await validateUrlSecurity(
        "http://169.254.169.254/latest/meta-data/"
      );
      expect(result.valid).toBe(false);
    });

    it("should reject path traversal attempts", async () => {
      const result = await validateUrlSecurity(
        "http://example.com/../../../etc/passwd"
      );
      expect(result.valid).toBe(false);
    });
  });

  describe("isPrivateIP", () => {
    it("should identify private IP addresses", () => {
      expect(isPrivateIP("10.0.0.1")).toBe(true);
      expect(isPrivateIP("192.168.1.1")).toBe(true);
      expect(isPrivateIP("172.16.0.1")).toBe(true);
      expect(isPrivateIP("127.0.0.1")).toBe(true);
    });

    it("should not flag public IP addresses", () => {
      expect(isPrivateIP("8.8.8.8")).toBe(false);
      expect(isPrivateIP("1.1.1.1")).toBe(false);
      expect(isPrivateIP("142.250.190.14")).toBe(false);
    });
  });

  describe("sanitizeUrl", () => {
    it("should remove tracking parameters", () => {
      const url =
        "https://example.com/page?utm_source=test&utm_medium=email&param=keep";
      const sanitized = sanitizeUrl(url);

      expect(sanitized).not.toContain("utm_source");
      expect(sanitized).not.toContain("utm_medium");
      expect(sanitized).toContain("param=keep");
    });

    it("should normalize hostname to lowercase", () => {
      const url = "https://EXAMPLE.COM/Page";
      const sanitized = sanitizeUrl(url);

      expect(sanitized).toContain("example.com");
    });

    it("should remove default ports", () => {
      const httpUrl = "http://example.com:80/path";
      const httpsUrl = "https://example.com:443/path";

      expect(sanitizeUrl(httpUrl)).not.toContain(":80");
      expect(sanitizeUrl(httpsUrl)).not.toContain(":443");
    });
  });

  describe("validateFileUpload", () => {
    it("should accept valid HTML files", () => {
      const file = {
        originalname: "test.html",
        mimetype: "text/html",
        size: 1024,
      };
      const result = validateFileUpload(file);

      expect(result.valid).toBe(true);
    });

    it("should reject files that are too large", () => {
      const file = {
        originalname: "large.html",
        mimetype: "text/html",
        size: 20 * 1024 * 1024, // 20MB
      };
      const result = validateFileUpload(file);

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toContain("too large");
    });

    it("should reject blocked extensions", () => {
      const file = {
        originalname: "malicious.exe",
        mimetype: "application/octet-stream",
        size: 1024,
      };
      const result = validateFileUpload(file);

      expect(result.valid).toBe(false);
    });

    it("should reject invalid MIME types", () => {
      const file = {
        originalname: "test.js",
        mimetype: "application/javascript",
        size: 1024,
      };
      const result = validateFileUpload(file);

      expect(result.valid).toBe(false);
    });
  });

  describe("sanitize", () => {
    describe("string sanitization", () => {
      it("should remove script tags", () => {
        const input = 'Hello <script>alert("xss")</script> World';
        const result = sanitize.string(input);

        expect(result).not.toContain("<script>");
        expect(result).not.toContain("</script>");
        expect(result).toContain("Hello");
        expect(result).toContain("World");
      });

      it("should remove event handlers", () => {
        const input = '<div onclick="evil()" onmouseover="bad()">Content</div>';
        const result = sanitize.string(input);

        expect(result).not.toContain("onclick");
        expect(result).not.toContain("onmouseover");
      });

      it("should trim whitespace", () => {
        const input = "  test string  ";
        const result = sanitize.string(input);

        expect(result).toBe("test string");
      });

      it("should remove null bytes", () => {
        const input = "test\0string";
        const result = sanitize.string(input);

        expect(result).toBe("teststring");
      });
    });

    describe("filename sanitization", () => {
      it("should remove special characters", () => {
        const input = "../../../etc/passwd";
        const result = sanitize.filename(input);

        expect(result).not.toContain("/");
        expect(result).not.toContain("..");
      });

      it("should limit filename length", () => {
        const input = "a".repeat(300);
        const result = sanitize.filename(input);

        expect(result.length).toBeLessThanOrEqual(255);
      });
    });
  });

  describe("deepSanitize", () => {
    it("should sanitize nested objects", () => {
      const input = {
        name: "<script>alert(1)</script>Name",
        nested: {
          value: 'onclick="evil()"',
        },
        array: ["<script>bad</script>", "good"],
      };

      const result = deepSanitize(input);

      expect(result.name).not.toContain("<script>");
      expect(result.nested.value).not.toContain("onclick");
      expect(result.array[0]).not.toContain("<script>");
      expect(result.array[1]).toBe("good");
    });

    it("should handle non-object values", () => {
      expect(deepSanitize("test")).toBe("test");
      expect(deepSanitize(123)).toBe(123);
      expect(deepSanitize(null)).toBe(null);
    });
  });
});
