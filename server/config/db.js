import mongoose from 'mongoose';

let connectionError = null;

/**
 * Connect to MongoDB using MONGODB_URI from environment variables.
 * Keeps connection status observable so API endpoints can fail cleanly
 * when MongoDB is not configured or reachable.
 */
export const connectDB = async () => {
  const uri = process.env.MONGODB_URI?.trim();

  if (!uri) {
    connectionError = 'MONGODB_URI is not configured in server environment.';
    console.warn(`[DB] ${connectionError}`);
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
    });
    connectionError = null;
    console.log(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return true;
  } catch (error) {
    connectionError = error.message;
    console.error(`[DB] Connection failed: ${error.message}`);
    return false;
  }
};

export const isDatabaseConnected = () => mongoose.connection.readyState === 1;

export const getDatabaseError = () => connectionError;
