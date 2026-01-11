/**
 * Request logger middleware with detailed information
 */
const requestLogger = (req, res, next) => {
  const start = Date.now();

  // Log request details
  console.log(`\n📥 ${req.method} ${req.originalUrl}`);

  if (Object.keys(req.query).length > 0) {
    console.log("   Query:", JSON.stringify(req.query));
  }

  if (req.body && Object.keys(req.body).length > 0) {
    // Don't log sensitive fields
    const safeBody = { ...req.body };
    const sensitiveFields = ["password", "token", "secret", "apiKey"];
    sensitiveFields.forEach((field) => {
      if (safeBody[field]) {
        safeBody[field] = "[REDACTED]";
      }
    });
    console.log("   Body:", JSON.stringify(safeBody));
  }

  // Log response on finish
  res.on("finish", () => {
    const duration = Date.now() - start;
    const statusEmoji = res.statusCode >= 400 ? "❌" : "✅";
    console.log(`${statusEmoji} ${res.statusCode} - ${duration}ms`);
  });

  next();
};

module.exports = requestLogger;
