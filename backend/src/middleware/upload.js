import multer from "multer";

export const MAX_IMAGES = 8;

export const uploadImages = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_IMAGES },
}).array("images", MAX_IMAGES);
