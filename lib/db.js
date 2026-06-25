// Cached Mongoose connection — safe for serverless (no connection storms).
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

/** @type {{ conn: import('mongoose').Mongoose | null, promise: Promise<import('mongoose').Mongoose> | null }} */
let cached = globalThis._mongoose;
if (!cached) cached = globalThis._mongoose = { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!MONGODB_URI) throw new Error("Missing MONGODB_URI environment variable.");
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
