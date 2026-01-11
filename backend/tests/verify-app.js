try {
  console.log("Loading app...");
  const app = require("../src/app");
  console.log("App loaded successfully");
} catch (error) {
  console.error("Failed to load app:", error);
  process.exit(1);
}
