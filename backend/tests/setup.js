const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

// Set test environment
process.env.NODE_ENV = "test";
process.env.LOG_LEVEL = "error";

// Increase timeout for tests
jest.setTimeout(30000);

// Connect to test database before all tests
beforeAll(async () => {
  // Read Mongo URI from config file
  const configPath = path.join(__dirname, "globalConfig.json");
  if (fs.existsSync(configPath)) {
    const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
    process.env.MONGODB_URI = config.mongoUri;
  } else {
    console.error("globalConfig.json not found! MONGODB_URI missing.");
  }

  if (mongoose.connection.readyState === 0) {
    if (process.env.MONGODB_URI) {
      await mongoose.connect(process.env.MONGODB_URI);
    } else {
      throw new Error("MONGODB_URI is not defined");
    }
  }
});

// Clear database between tests
afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  }
});

// Disconnect after all tests
afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.close();
  }
});

// Suppress console logs in tests
global.console = {
  ...console,
  log: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  // error: jest.fn() // Keep errors
};
