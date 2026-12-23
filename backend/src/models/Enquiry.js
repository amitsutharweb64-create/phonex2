import mongoose from "mongoose";

export const ENQUIRY_TYPES = ["contact", "quotation", "whatsapp"];
export const ENQUIRY_STATUSES = ["new", "contacted", "closed"];

const itemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    // Copied at the time of the enquiry, so the record survives product edits
    name: String,
    code: String,
    capacity: String,
    colour: String,
    variant: String,
    quantity: { type: Number, min: 1, max: 1000000 },
  },
  { _id: false },
);

const enquirySchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ENQUIRY_TYPES,
      default: "contact",
      index: true,
    },
    name: { type: String, trim: true, default: "" },
    company: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, lowercase: true, default: "" },
    phone: { type: String, trim: true, default: "" },
    message: { type: String, trim: true, default: "" },
    items: { type: [itemSchema], default: [] },
    status: {
      type: String,
      enum: ENQUIRY_STATUSES,
      default: "new",
      index: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Enquiry", enquirySchema);
