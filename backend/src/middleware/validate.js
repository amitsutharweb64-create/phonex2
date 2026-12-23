import mongoose from "mongoose";
import { HttpError } from "../utils/httpError.js";

// Rejects malformed ids before they reach a query
export function validateId(req, res, next, id) {
  if (!mongoose.isValidObjectId(id)) throw new HttpError(404, "Not found");
  next();
}
