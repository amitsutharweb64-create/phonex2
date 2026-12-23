import Enquiry, { ENQUIRY_STATUSES, ENQUIRY_TYPES } from "../models/Enquiry.js";
import Product from "../models/Product.js";
import { HttpError } from "../utils/httpError.js";
import { toText } from "../utils/text.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[+\d][\d\s()-]{6,19}$/;

// Product names and codes come from the database, never from the browser
async function readItems(input) {
  if (!input) return [];
  if (!Array.isArray(input) || input.length > 100)
    throw new HttpError(400, "Check your cart (maximum 100 lines)");
  const ids = input.map((x) => String(x?.product));
  if (ids.some((x) => !/^[a-f0-9]{24}$/i.test(x)))
    throw new HttpError(400, "Invalid product");
  const products = await Product.find({ _id: { $in: ids }, isActive: true });
  return input.map(({ product, quantity, colour = "", variant = "" }) => {
    const p = products.find((x) => String(x._id) === product);
    if (
      !p ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > 1000000 ||
      (colour && !p.colours.includes(colour))
    )
      throw new HttpError(
        400,
        "Check availability, colours and quantities in your cart",
      );
    if (
      variant &&
      !p.specifications
        .find((x) => x.label === "Available models")
        ?.value.split(",")
        .map((x) => x.trim())
        .includes(variant)
    )
      throw new HttpError(400, "Unknown variant");
    return {
      product,
      variant,
      name: p.name,
      capacity: p.capacity,
      code: p.code,
      colour,
      quantity,
    };
  });
}

export async function createEnquiry(req, res) {
  const body = req.body || {};
  // Hidden field that people never see. Only bots fill it in.
  if (toText(body.website))
    return res.status(201).json({ message: "Enquiry received" });

  const type = ENQUIRY_TYPES.includes(body.type) ? body.type : "contact";
  const enquiry = {
    type,
    name: toText(body.name, 100),
    company: toText(body.company, 120),
    email: toText(body.email, 150),
    phone: toText(body.phone, 20),
    message: [
      body.city && "City: " + toText(body.city, 80),
      body.interest && "Product: " + toText(body.interest, 120),
      body.amount && "Quantity: " + toText(body.amount, 12),
      toText(body.message, 2000),
    ]
      .filter(Boolean)
      .join("\n"),
    items: await readItems(body.items),
  };

  if (type === "whatsapp") {
    // Logged when a visitor opens WhatsApp. Their details arrive in the chat.
    if (!enquiry.items.length)
      throw new HttpError(400, "Add at least one product");
  } else {
    if (!enquiry.name) throw new HttpError(400, "Enter your name");
    if (!PHONE.test(enquiry.phone))
      throw new HttpError(400, "Enter a valid phone number");
    if (enquiry.email && !EMAIL.test(enquiry.email))
      throw new HttpError(400, "Enter a valid email address");
    if (type === "contact" && !toText(body.message))
      throw new HttpError(400, "Enter a message");
    if (type === "quotation" && !enquiry.items.length && !enquiry.message) {
      throw new HttpError(400, "Add a product or describe what you need");
    }
  }

  await Enquiry.create(enquiry);
  return res.status(201).json({ message: "Enquiry received" });
}

// ---------- Admin ----------

export async function listEnquiries(req, res) {
  const filter = {};
  if (ENQUIRY_STATUSES.includes(req.query.status))
    filter.status = req.query.status;
  if (ENQUIRY_TYPES.includes(req.query.type)) filter.type = req.query.type;
  const limit = 20;
  const page = Math.max(Math.floor(Number(req.query.page)) || 1, 1);
  const [enquiries, total] = await Promise.all([
    Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Enquiry.countDocuments(filter),
  ]);
  res.json({
    enquiries,
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
  });
}

export async function updateEnquiry(req, res) {
  const status = toText(req.body?.status);
  if (!ENQUIRY_STATUSES.includes(status))
    throw new HttpError(400, "Unknown status");
  const enquiry = await Enquiry.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true },
  );
  if (!enquiry) throw new HttpError(404, "Enquiry not found");
  res.json(enquiry);
}

export async function deleteEnquiry(req, res) {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
  if (!enquiry) throw new HttpError(404, "Enquiry not found");
  res.json({ message: "Enquiry deleted" });
}
