const mongoose = require('mongoose');

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  // If in test mode, memory server can be handled by test setup
  if (process.env.NODE_ENV === 'test') {
    return;
  }

  if (uri && uri !== 'memory') {
    try {
      console.log(`[Database] Attempting connection to MongoDB at: ${uri.replace(/\/\/([^:]+):([^@]+)@/, '//$1:****@')}`);
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 4000,
      });
      console.log(`[Database] Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);
      return conn;
    } catch (err) {
      console.warn(`[Database] Could not connect to external MongoDB: ${err.message}`);
      console.log('[Database] Falling back to high-performance embedded in-memory MongoDB...');
    }
  }

  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create();
    const memoryUri = mongodInstance.getUri();
    const conn = await mongoose.connect(memoryUri);
    console.log(`[Database] Connected to embedded in-memory MongoDB: ${memoryUri}`);
    return conn;
  } catch (memErr) {
    console.error(`[Database] Failed to start in-memory MongoDB: ${memErr.message}`);
    throw memErr;
  }
};

const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongodInstance) {
      await mongodInstance.stop();
    }
  } catch (error) {
    console.error(`[Database] Error disconnecting: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };
