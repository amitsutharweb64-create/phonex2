import fs from "node:fs";
import path from "node:path";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { BACKEND_ROOT, env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import adminRoutes from "./routes/adminRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import publicRoutes from "./routes/publicRoutes.js";

const app = express();
app.set("trust proxy", env.trustProxy);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        "img-src": ["'self'", "data:", "blob:"], // blob: shows photos before they are uploaded
        "upgrade-insecure-requests": null, // keeps plain http://localhost working
      },
    },
  }),
);
app.use(cors({ origin: env.clientUrls, credentials: true }));
app.use(express.json({ limit: "200kb" }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", publicRoutes);
app.use("/api", notFound);

// After "npm run build" in frontend/, this server also serves the website
const dist = path.resolve(BACKEND_ROOT, "../frontend/dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.use((req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.use(errorHandler);

export default app;
