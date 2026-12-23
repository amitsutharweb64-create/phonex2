import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ["hero", "banner", "logo", "catalogue", "gallery", "factory"],
      required: true,
    },
    title: { type: String, trim: true, maxlength: 100 },
    file: { type: mongoose.Schema.Types.ObjectId, required: true },
    category: String,
  },
  { timestamps: true },
);
export const Banner = mongoose.model("Banner", schema);
export const Gallery = mongoose.model("Gallery", schema.clone());
