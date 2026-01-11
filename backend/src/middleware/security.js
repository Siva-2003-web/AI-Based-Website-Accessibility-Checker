const validator = require("validator");
const { URL } = require("url");
const dns = require("dns").promises;
const net = require("net");

/**
 * Security Middleware
 * Provides SSRF protection, URL validation, and security utilities
 */

// Private IP ranges to block for SSRF prevention
const PRIVATE_IP_RANGES = [
  { start: "10.0.0.0", end: "10.255.255.255" },
  { start: "172.16.0.0", end: "172.31.255.255" },
  { start: "192.168.0.0", end: "192.168.255.255" },
  { start: "127.0.0.0", end: "127.255.255.255" },
  { start: "169.254.0.0", end: "169.254.255.255" },
  { start: "0.0.0.0", end: "0.255.255.255" },
];

// Blocked hostnames
const BLOCKED_HOSTNAMES = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "metadata.google.internal",
  "169.254.169.254", // AWS metadata
  "metadata.google.com",
];

// Allowed URL protocols
const ALLOWED_PROTOCOLS = ["http:", "https:"];

// Blocked file extensions for uploads
const BLOCKED_EXTENSIONS = [
  ".exe",
  ".bat",
  ".cmd",
  ".sh",
  ".ps1",
  ".php",
  ".jsp",
  ".asp",
];

/**
 * Convert IP to number for range comparison
 */
function ipToNumber(ip) {
  const parts = ip.split(".").map(Number);
  return (parts[0] << 24) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

/**
 * Check if IP is in private range
 */
function isPrivateIP(ip) {
  if (!net.isIPv4(ip)) return false;

  const ipNum = ipToNumber(ip);

  for (const range of PRIVATE_IP_RANGES) {
    const start = ipToNumber(range.start);
    const end = ipToNumber(range.end);
    if (ipNum >= start && ipNum <= end) {
      return true;
    }
  }

  return false;
}

/**
 * Validate URL for SSRF attacks
 */
async function validateUrlSecurity(url) {
  const errors = [];

  try {
    // Check for suspicious patterns in raw URL (before normalization)
    if (url.includes("/../") || url.includes("\\..\\")) {
      errors.push("URL contains suspicious path traversal patterns.");
      return { valid: false, errors };
    }

    // Parse URL
    const parsed = new URL(url);

    // Check protocol
    if (!ALLOWED_PROTOCOLS.includes(parsed.protocol)) {
      errors.push(
        `Invalid protocol: ${parsed.protocol}. Only HTTP/HTTPS allowed.`
      );
      return { valid: false, errors };
    }

    // Check for blocked hostnames
    if (BLOCKED_HOSTNAMES.includes(parsed.hostname.toLowerCase())) {
      errors.push("URL hostname is blocked for security reasons.");
      return { valid: false, errors };
    }

    // Check for IP addresses in hostname
    if (net.isIP(parsed.hostname)) {
      if (isPrivateIP(parsed.hostname)) {
        errors.push("Private IP addresses are not allowed.");
        return { valid: false, errors };
      }
    } else {
      // DNS resolution check
      try {
        const addresses = await dns.resolve4(parsed.hostname);
        for (const ip of addresses) {
          if (isPrivateIP(ip)) {
            errors.push("URL resolves to a private IP address.");
            return { valid: false, errors };
          }
        }
      } catch (dnsError) {
        errors.push(`DNS resolution failed for ${parsed.hostname}.`);
        return { valid: false, errors };
      }
    }

    // Check for suspicious patterns
    if (parsed.hostname.includes("..") || parsed.pathname.includes("..")) {
      errors.push("URL contains suspicious path traversal patterns.");
      return { valid: false, errors };
    }

    // Check for encoded characters that might bypass validation
    const decodedUrl = decodeURIComponent(url);
    if (
      /@/.test(parsed.hostname) ||
      (decodedUrl !== url &&
        BLOCKED_HOSTNAMES.some((h) => decodedUrl.includes(h)))
    ) {
      errors.push("URL contains suspicious encoded characters.");
      return { valid: false, errors };
    }

    return { valid: true, errors: [], parsedUrl: parsed };
  } catch (error) {
    errors.push(`Invalid URL format: ${error.message}`);
    return { valid: false, errors };
  }
}

/**
 * SSRF protection middleware
 */
const ssrfProtection = async (req, res, next) => {
  const url = req.body?.url || req.query?.url;

  if (url) {
    const validation = await validateUrlSecurity(url);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: "URL validation failed",
        errors: validation.errors,
      });
    }

    // Store parsed URL for later use
    req.validatedUrl = validation.parsedUrl;
  }

  next();
};

/**
 * Sanitize URL (remove tracking parameters, normalize)
 */
function sanitizeUrl(url) {
  try {
    const parsed = new URL(url);

    // Remove common tracking parameters
    const trackingParams = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "fbclid",
      "gclid",
    ];
    trackingParams.forEach((param) => parsed.searchParams.delete(param));

    // Normalize hostname to lowercase
    parsed.hostname = parsed.hostname.toLowerCase();

    // Remove default ports
    if (
      (parsed.protocol === "http:" && parsed.port === "80") ||
      (parsed.protocol === "https:" && parsed.port === "443")
    ) {
      parsed.port = "";
    }

    // Remove trailing slash from path
    parsed.pathname = parsed.pathname.replace(/\/+$/, "") || "/";

    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Validate file upload
 */
function validateFileUpload(file, options = {}) {
  const errors = [];
  const maxSize = options.maxSize || 10 * 1024 * 1024; // 10MB default
  const allowedMimeTypes = options.allowedMimeTypes || [
    "text/html",
    "text/plain",
  ];

  if (!file) {
    return { valid: false, errors: ["No file provided"] };
  }

  // Check file size
  if (file.size > maxSize) {
    errors.push(`File too large. Maximum size is ${maxSize / 1024 / 1024}MB.`);
  }

  // Check MIME type
  if (!allowedMimeTypes.includes(file.mimetype)) {
    errors.push(
      `Invalid file type: ${file.mimetype}. Allowed: ${allowedMimeTypes.join(
        ", "
      )}`
    );
  }

  // Check file extension
  const ext = "." + (file.originalname?.split(".").pop() || "").toLowerCase();
  if (BLOCKED_EXTENSIONS.includes(ext)) {
    errors.push(`File extension ${ext} is not allowed.`);
  }

  // Check for double extensions
  const parts = file.originalname?.split(".") || [];
  if (
    parts.length > 2 &&
    BLOCKED_EXTENSIONS.includes("." + parts[parts.length - 2].toLowerCase())
  ) {
    errors.push("Double file extensions detected.");
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Content Security Policy headers
 */
const cspHeaders = {
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    imgSrc: ["'self'", "data:", "https:"],
    fontSrc: ["'self'", "https:", "data:"],
    connectSrc: ["'self'"],
    frameSrc: ["'none'"],
    objectSrc: ["'none'"],
    upgradeInsecureRequests: [],
  },
};

/**
 * Additional security headers middleware
 */
const securityHeaders = (req, res, next) => {
  // Prevent clickjacking
  res.setHeader("X-Frame-Options", "DENY");

  // Prevent MIME type sniffing
  res.setHeader("X-Content-Type-Options", "nosniff");

  // Enable XSS protection
  res.setHeader("X-XSS-Protection", "1; mode=block");

  // Referrer policy
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  // Permissions policy
  res.setHeader(
    "Permissions-Policy",
    "geolocation=(), microphone=(), camera=()"
  );

  // Remove X-Powered-By
  res.removeHeader("X-Powered-By");

  // Cache control for API responses
  if (req.path.startsWith("/api")) {
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate"
    );
    res.setHeader("Pragma", "no-cache");
    res.setHeader("Expires", "0");
  }

  next();
};

/**
 * Input sanitization utilities
 */
const sanitize = {
  // Sanitize string input
  string: (input, options = {}) => {
    if (typeof input !== "string") return input;

    let sanitized = input;

    // Trim whitespace
    sanitized = sanitized.trim();

    // Remove null bytes
    sanitized = sanitized.replace(/\0/g, "");

    // Escape HTML if requested
    if (options.escapeHtml) {
      sanitized = validator.escape(sanitized);
    }

    // Remove script tags
    sanitized = sanitized.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");

    // Remove event handlers
    sanitized = sanitized.replace(/on\w+\s*=/gi, "");

    // Limit length
    if (options.maxLength && sanitized.length > options.maxLength) {
      sanitized = sanitized.substring(0, options.maxLength);
    }

    return sanitized;
  },

  // Sanitize HTML content
  html: (input) => {
    if (typeof input !== "string") return input;

    // Allow only safe HTML tags
    const safeTagPattern =
      /<\/?(?:p|br|div|span|h[1-6]|ul|ol|li|a|img|table|tr|td|th|thead|tbody|strong|em|code|pre|blockquote)[^>]*>/gi;

    // Remove dangerous attributes
    let sanitized = input
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
      .replace(/javascript:/gi, "")
      .replace(/on\w+\s*=/gi, "")
      .replace(/data:/gi, "");

    return sanitized;
  },

  // Sanitize email
  email: (input) => {
    if (typeof input !== "string") return input;
    return validator.normalizeEmail(input.trim()) || input;
  },

  // Sanitize filename
  filename: (input) => {
    if (typeof input !== "string") return input;
    return input
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/\.{2,}/g, ".")
      .substring(0, 255);
  },
};

/**
 * Deep sanitize object
 */
function deepSanitize(obj, options = {}) {
  if (typeof obj === "string") {
    return sanitize.string(obj, options);
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => deepSanitize(item, options));
  }

  if (obj && typeof obj === "object") {
    const sanitized = {};
    for (const [key, value] of Object.entries(obj)) {
      sanitized[sanitize.string(key)] = deepSanitize(value, options);
    }
    return sanitized;
  }

  return obj;
}

/**
 * Request body sanitization middleware
 */
const sanitizeRequest =
  (options = {}) =>
  (req, res, next) => {
    if (req.body) {
      req.body = deepSanitize(req.body, options);
    }
    if (req.query) {
      req.query = deepSanitize(req.query, options);
    }
    if (req.params) {
      req.params = deepSanitize(req.params, options);
    }
    next();
  };

module.exports = {
  validateUrlSecurity,
  ssrfProtection,
  sanitizeUrl,
  validateFileUpload,
  securityHeaders,
  sanitize,
  deepSanitize,
  sanitizeRequest,
  cspHeaders,
  isPrivateIP,
  BLOCKED_HOSTNAMES,
  ALLOWED_PROTOCOLS,
};
