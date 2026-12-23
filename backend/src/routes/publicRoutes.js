import { Router } from "express";
import { listCategories } from "../controllers/categoryController.js";
import { createEnquiry } from "../controllers/enquiryController.js";
import { getImage } from "../controllers/imageController.js";
import {
  getFilterOptions,
  getProduct,
  listProducts,
} from "../controllers/productController.js";
import { getSettings } from "../controllers/settingsController.js";
import { enquiryLimiter } from "../middleware/rateLimits.js";
import { validateId } from "../middleware/validate.js";

const router = Router();
router.param("id", validateId);

router.get("/products", listProducts);
router.get("/products/filters", getFilterOptions);
router.get("/products/:slug", getProduct);
router.get("/categories", listCategories);
router.get("/settings", getSettings);
router.get("/images/:id", getImage);
router.post("/enquiries", enquiryLimiter, createEnquiry);

import { media } from "../controllers/media.js";
router.get("/media", media);
export default router;
