import jwt from "jsonwebtoken";
import Admin from "../models/Admin.js";
import { env } from "../config/env.js";
import { HttpError } from "../utils/httpError.js";

export const COOKIE_NAME = "phoenix_admin";

export async function requireAdmin(req, res, next) {
  let payload;
  try {
    payload = jwt.verify(req.cookies?.[COOKIE_NAME] || "", env.jwtSecret, {
      algorithms: ["HS256"],
    });
  } catch {
    throw new HttpError(401, "Please sign in to continue");
  }
  const admin = await Admin.findById(payload.id);
  if (!admin) throw new HttpError(401, "Please sign in to continue");
  req.admin = admin;
  next();
}
