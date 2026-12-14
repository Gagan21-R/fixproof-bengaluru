const mongoose = require('mongoose');

let memServer = null;

/**
 * Connects to MongoDB. If MONGO_URI is not set, boots an in-memory MongoDB
 * (mongodb-memory-server) so the app runs on any laptop with zero setup.
 * Production deployments MUST set MONGO_URI (e.g. a MongoDB Atlas cluster).
 */
async function connectDB(uri = process.env.MONGO_URI) {
  let usingMemory = false;
  if (!uri) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memServer = await MongoMemoryServer.create();
    uri = memServer.getUri();
    usingMemory = true;
  }
  await mongoose.connect(uri);
  return { usingMemory };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memServer) {
    await memServer.stop();
    memServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
