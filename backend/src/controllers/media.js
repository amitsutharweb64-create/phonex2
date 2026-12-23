import { Banner, Gallery } from "../models/Media.js";
import { saveImage, storeFile, deleteImages } from "../utils/imageStore.js";
import { HttpError } from "../utils/httpError.js";
import Category from "../models/Category.js";
export async function media(req, res) {
  const lists = await Promise.all(
    [Banner, Gallery].map((Model) => Model.find().sort({ createdAt: -1 })),
  );
  res.json(lists.flat());
}
export async function addMedia(req, res) {
  const { kind, title, category } = req.body;
  if (
    !req.file ||
    !["hero", "banner", "gallery", "factory", "logo", "catalogue"].includes(
      kind,
    ) ||
    !title?.trim() ||
    title.length > 100
  )
    throw new HttpError(400, "Provide a file and a short title");
  if (kind === "hero" && !(await Category.exists({ slug: String(category) })))
    throw new HttpError(400, "Choose a category");
  const b = req.file.buffer,
    pdf = kind === "catalogue";
  if (
    pdf &&
    (!b.subarray(0, 5).equals(Buffer.from("%PDF-")) ||
      !b.subarray(-1024).includes("%%EOF"))
  )
    throw new HttpError(400, "Choose a valid PDF");
  const file = pdf
    ? await storeFile(b, "catalogue.pdf", "application/pdf")
    : await saveImage(b, kind);
  const Model = ["gallery", "factory"].includes(kind) ? Gallery : Banner;
  try {
    res.status(201).json(await Model.create({ kind, title, file, category }));
  } catch (e) {
    await deleteImages([file]);
    throw e;
  }
}
export async function removeMedia(req, res) {
  const entry =
    (await Banner.findByIdAndDelete(req.params.id)) ||
    (await Gallery.findByIdAndDelete(req.params.id));
  if (entry) await deleteImages([entry.file]);
  res.json({ ok: true });
}
