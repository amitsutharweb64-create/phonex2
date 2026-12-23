import sharp from "sharp";
import mongoose from "mongoose";
import { HttpError } from "./httpError.js";

const bucket = () =>
  new mongoose.mongo.GridFSBucket(mongoose.connection.db, {
    bucketName: "productImages",
  });

// Reads the real file type from its first bytes instead of trusting the name
export function detectImageType(buffer) {
  if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])))
    return "image/jpeg";
  if (buffer.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])))
    return "image/png";
  if (
    buffer.toString("latin1", 0, 4) === "RIFF" &&
    buffer.toString("latin1", 8, 12) === "WEBP"
  )
    return "image/webp";
  return null;
}

export async function saveImage(buffer, filename) {
  let contentType = detectImageType(buffer);
  if (!contentType)
    throw new HttpError(400, `${filename} is not a JPG, PNG or WebP image`);
  try {
    buffer = await sharp(buffer, { limitInputPixels: 32000000 })
      .rotate()
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 91 })
      .toBuffer();
  } catch {
    throw new HttpError(400, "Cannot decode image");
  }
  contentType = "image/webp";
  return storeFile(buffer, filename + ".webp", contentType);
}
export function storeFile(buffer, filename, contentType) {
  return new Promise((resolve, reject) => {
    const upload = bucket().openUploadStream(filename, {
      metadata: { contentType },
    });
    upload.on("error", reject);
    upload.on("finish", () => resolve(upload.id));
    upload.end(buffer);
  });
}

export async function findImage(id) {
  const [file] = await bucket()
    .find({ _id: new mongoose.Types.ObjectId(id) })
    .toArray();
  return file;
}

export const openImage = (id) =>
  bucket().openDownloadStream(new mongoose.Types.ObjectId(id));

export async function deleteImages(ids) {
  for (const id of ids) {
    // The file may already be gone, which is the result we want anyway
    await bucket()
      .delete(new mongoose.Types.ObjectId(id))
      .catch(() => {});
  }
}
