const { MongoMemoryServer } = require("mongodb-memory-server");
const fs = require("fs");
const path = require("path");

let mongod;

module.exports = async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  // Write the URI to a config file
  const configPath = path.join(__dirname, "globalConfig.json");
  fs.writeFileSync(configPath, JSON.stringify({ mongoUri: uri }));

  // Store the instance globally for teardown
  global.__MONGOD__ = mongod;

  console.log("MongoDB Memory Server started:", uri);
};
