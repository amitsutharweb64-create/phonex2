import mongoose from "mongoose";

// Single document holding the contact details shown across the site
const settingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "company", unique: true },
    companyName: { type: String, trim: true, default: "Phoenix Mouldings" },
    tagline: { type: String, trim: true, default: "" },
    about: { type: String, trim: true, default: "" },
    phones: { type: [String], default: [] },
    whatsapp: { type: String, trim: true, default: "" }, // digits only, with country code
    email: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    mapUrl: { type: String, trim: true, default: "" },
    socialUrl: { type: String, trim: true, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("CompanySettings", settingsSchema);
