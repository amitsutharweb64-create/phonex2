import Admin, { hashPassword } from "../models/Admin.js";
import { env } from "../config/env.js";

// Creates the admin from .env, or resets the password when one is already there
export async function ensureAdmin({ resetPassword }) {
  const { adminEmail: email, adminPassword: password } = env;
  if (!email || !password)
    return 'Admin skipped: set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env, then run "npm run admin"';
  if (password.length < 10)
    return "Admin skipped: ADMIN_PASSWORD needs at least 10 characters";

  const existing = await Admin.findOne({ email });
  if (existing && !resetPassword) return `Admin already exists: ${email}`;
  const passwordHash = await hashPassword(password);
  if (existing) {
    existing.passwordHash = passwordHash;
    await existing.save();
    return `Admin password updated: ${email}`;
  }
  await Admin.create({ email, passwordHash });
  return `Admin created: ${email}`;
}
