import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
      maxlength: 60,
    },
    slug: { type: String, required: true, unique: true },
    description: { type: String, trim: true, default: "", maxlength: 300 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export default mongoose.model("Category", categorySchema);
