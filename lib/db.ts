import mongoose from "mongoose";

type MongooseCache = {
  connection: typeof mongoose | null;
  pending: Promise<typeof mongoose> | null;
};

/* Cached on globalThis so dev hot reloads and serverless reuse one connection. */
const globalForMongoose = globalThis as typeof globalThis & { mongooseCache?: MongooseCache };
const cache: MongooseCache = (globalForMongoose.mongooseCache ??= { connection: null, pending: null });

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.connection) return cache.connection;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not set. Copy .env.example to .env.local and add your MongoDB Atlas connection string.",
    );
  }

  cache.pending ??= mongoose.connect(uri, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 5000,
  });

  try {
    cache.connection = await cache.pending;
  } catch (error) {
    cache.pending = null;
    throw error;
  }
  return cache.connection;
}
