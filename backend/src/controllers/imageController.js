import { findImage, openImage } from "../utils/imageStore.js";
import { HttpError } from "../utils/httpError.js";

export async function getImage(req, res) {
  const file = await findImage(req.params.id);
  if (!file) throw new HttpError(404, "Image not found");
  // An image id always points to the same bytes, so browsers can keep it
  if (file.metadata?.contentType === "application/pdf")
    res.attachment("Phoenix-Catalogue.pdf");
  res.set({
    "Content-Type": file.metadata?.contentType || "application/octet-stream",
    "Content-Length": String(file.length),
    "Cache-Control": "public, max-age=31536000, immutable",
  });
  const stream = openImage(req.params.id);
  stream.on("error", () => res.destroy());
  stream.pipe(res);
}
