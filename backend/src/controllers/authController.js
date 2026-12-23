import jwt from "jsonwebtoken";
import Admin, { checkPassword } from "../models/Admin.js";
import { COOKIE_NAME } from "../middleware/auth.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";
import { toText } from "../utils/text.js";

const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: env.isProduction,
  path: "/",
};
// Compared against when the email is unknown, so both cases take the same time
const DUMMY_HASH =
  "$2a$12$C6UzMDM.H6dfI/f/IKcEeO7ZbQZ2jqvD6Yy2b7Q5G3kZx1rG0mC5e";

export async function login(req, res) {
  const email = toText(req.body?.email).toLowerCase();
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";
  const admin = email ? await Admin.findOne({ email }) : null;
  const valid = await checkPassword(
    password,
    admin?.passwordHash || DUMMY_HASH,
  );
  if (!admin || !valid)
    throw new HttpError(401, "Email or password is incorrect");

  const token = jwt.sign({ id: String(admin._id) }, env.jwtSecret, {
    expiresIn: "8h",
  });
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions,
    maxAge: 8 * 60 * 60 * 1000,
  });
  res.json({ email: admin.email });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.json({ message: "Signed out" });
}

export const me = (req, res) => res.json({ email: req.admin.email });
