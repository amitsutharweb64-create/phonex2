import { Router } from "express";
import {
  adminListCategories,
  createCategory,
  deleteCategory,
  updateCategory,
} from "../controllers/categoryController.js";
import { getDashboard } from "../controllers/dashboardController.js";
import {
  deleteEnquiry,
  listEnquiries,
  updateEnquiry,
} from "../controllers/enquiryController.js";
import {
  adminGetProduct,
  adminListProducts,
  createProduct,
  deleteProduct,
  updateProduct,
} from "../controllers/productController.js";
import { updateSettings } from "../controllers/settingsController.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadImages } from "../middleware/upload.js";
import { validateId } from "../middleware/validate.js";

const router = Router();
router.use(requireAdmin); // every route below needs a signed-in admin
router.param("id", validateId);

router.get("/dashboard", getDashboard);

router
  .route("/products")
  .get(adminListProducts)
  .post(uploadImages, createProduct);
router
  .route("/products/:id")
  .get(adminGetProduct)
  .put(uploadImages, updateProduct)
  .delete(deleteProduct);

router.route("/categories").get(adminListCategories).post(createCategory);
router.route("/categories/:id").put(updateCategory).delete(deleteCategory);

router.get("/enquiries", listEnquiries);
router.route("/enquiries/:id").patch(updateEnquiry).delete(deleteEnquiry);

router.put("/settings", updateSettings);

import multer from "multer";
import { addMedia, removeMedia } from "../controllers/media.js";
router.post(
  "/media",
  multer({ limits: { fileSize: 16000000, files: 1 } }).single("file"),
  addMedia,
);
router.delete("/media/:id", removeMedia);
export default router;
