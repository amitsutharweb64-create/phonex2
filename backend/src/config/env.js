import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

export const BACKEND_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
dotenv.config({ path: path.join(BACKEND_ROOT, ".env") });

export const env = {
  isProduction: process.env.NODE_ENV === "production",
  port: Number(process.env.PORT) || 5000,
  mongoUri:
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/phoenix_mouldings",
  // Optional: overrides the database name in MONGODB_URI
  mongoDb: process.env.MONGODB_DB || undefined,
  // Set to 1 to load missing catalogue products when the server starts
  seedOnStart: process.env.SEED_ON_START === "1",
  jwtSecret: process.env.JWT_SECRET || "",
  adminEmail: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || "",
  clientUrls: (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((url) => url.trim()),
  trustProxy: Number(process.env.TRUST_PROXY) || 0,
};
