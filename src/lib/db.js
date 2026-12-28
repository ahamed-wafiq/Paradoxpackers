import mongoose from 'mongoose';

const globalForMongoose = globalThis;

if (!globalForMongoose.__paradoxMongoose) {
  globalForMongoose.__paradoxMongoose = {
    conn: null,
    promise: null,
    error: null,
  };
}

const cache = globalForMongoose.__paradoxMongoose;

/**
 * Reusable MongoDB connection utility for Next.js App Router and custom Node server.
 * Caches the active Mongoose connection across requests and handles clean error reporting.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    cache.error = 'MONGODB_URI is not configured in server environment.';
    cache.conn = null;
    cache.promise = null;
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    cache.conn = mongoose.connection;
    cache.error = null;
    return true;
  }

  if (!cache.promise) {
    mongoose.set('strictQuery', true);
    cache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 5000,
        bufferCommands: false,
      })
      .then((mongooseInstance) => {
        cache.error = null;
        cache.conn = mongooseInstance.connection;
        return mongooseInstance.connection;
      })
      .catch((error) => {
        cache.error = error.message;
        cache.conn = null;
        cache.promise = null;
        console.error(`[DB] Connection failed: ${error.message}`);
        return null;
      });
  }

  const conn = await cache.promise;
  return Boolean(conn && mongoose.connection.readyState === 1);
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}

export function getDatabaseError() {
  return cache.error;
}
