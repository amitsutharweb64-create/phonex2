import { env } from "../config/env.js";

export const notFound = (req, res) =>
  res.status(404).json({ message: "Not found" });

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err.name === "ValidationError") {
    return res
      .status(400)
      .json({ message: Object.values(err.errors)[0].message });
  }
  if (err.code === 11000)
    return res.status(409).json({ message: "That name is already in use" });
  if (err.name === "MulterError") {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Each image must be 5 MB or smaller"
        : "Upload up to 8 images at a time";
    return res.status(400).json({ message });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  return res.status(status).json({
    message:
      status >= 500 && env.isProduction
        ? "Something went wrong on our side"
        : err.message,
  });
}
