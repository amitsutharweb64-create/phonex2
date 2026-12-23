import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDB() {
  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 8000,
    dbName: env.mongoDb,
  });
  console.log("MongoDB connected");
}

export const disconnectDB = () => mongoose.disconnect();
