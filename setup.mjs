import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL(".", import.meta.url)));
if (!existsSync("backend/.env")) {
  const env = readFileSync("backend/.env.example", "utf8").replace(
    /^JWT_SECRET=.*$/m,
    "JWT_SECRET=" + randomBytes(48).toString("hex"),
  );
  writeFileSync("backend/.env", env, { flag: "wx", mode: 0o600 });
}
for (const cwd of ["backend", "frontend"]) {
  execFileSync(process.platform === "win32" ? "npm.cmd" : "npm", ["ci"], {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
}
console.log(
  "Set MONGODB_URI, ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env. Run npm run seed and npm start in the top folder.",
);
