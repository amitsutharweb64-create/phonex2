import Category from "../models/Category.js";
import Enquiry from "../models/Enquiry.js";
import Product from "../models/Product.js";

export async function getDashboard(req, res) {
  const [
    products,
    hidden,
    withoutImages,
    categories,
    enquiries,
    newEnquiries,
    recent,
  ] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ isActive: false }),
    Product.countDocuments({ "images.0": { $exists: false } }),
    Category.countDocuments(),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: "new" }),
    Enquiry.find().sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({
    products,
    hidden,
    withoutImages,
    categories,
    enquiries,
    newEnquiries,
    recent,
  });
}
