import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

if (env.jwtSecret.length < 32) {
  console.error(
    "Set JWT_SECRET in backend/.env to at least 32 characters. See .env.example.",
  );
  process.exit(1);
}

try {
  await connectDB();
} catch (err) {
  console.error(`Could not connect to MongoDB: ${err.message}`);
  process.exit(1);
}

app.listen(env.port, () => {
  console.log(`API running at http://localhost:${env.port}/api`);
  if (env.seedOnStart) {
    // Runs separately so the API can answer while photos are loading
    const script = fileURLToPath(new URL("./scripts/seed.js", import.meta.url));
    spawn(process.execPath, [script], { stdio: "inherit" })
      .on("error", (err) => console.error(`Seed failed: ${err.message}`))
      .on("exit", (code) => console.log(`Seed finished with code ${code}`));
  }
});
