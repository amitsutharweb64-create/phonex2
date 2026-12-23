import mongoose from "mongoose";

// Only the name and category are required. Every specification is optional, so
// a product never has to carry a value that has not been verified.
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 120,
    },
    slug: { type: String, required: true, unique: true },
    code: { type: String, trim: true, default: "", maxlength: 40 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
      index: true,
    },
    description: { type: String, trim: true, default: "", maxlength: 2000 },
    capacity: { type: String, trim: true, default: "", maxlength: 40 },
    packSize: { type: Number, min: 1, default: null },
    material: { type: String, trim: true, default: "", maxlength: 80 },
    capType: { type: String, trim: true, default: "", maxlength: 80 },
    colours: { type: [String], default: [] },
    features: { type: [String], default: [] },
    specifications: {
      type: [{ _id: false, label: String, value: String }],
      default: [],
    },
    images: { type: [mongoose.Schema.Types.ObjectId], default: [] }, // GridFS file ids
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    source: { type: String, default: "", select: false }, // asset the details were taken from
  },
  { timestamps: true },
);

productSchema.index(
  { name: 1, category: 1, capacity: 1, code: 1, packSize: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } },
);
export default mongoose.model("Product", productSchema);
