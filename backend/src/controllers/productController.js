import Product from "../models/Product.js";
import Category from "../models/Category.js";
import { MAX_IMAGES } from "../middleware/upload.js";
import { deleteImages, saveImage } from "../utils/imageStore.js";
import { HttpError } from "../utils/httpError.js";
import {
  capacityInMl,
  escapeRegex,
  toList,
  toText,
  uniqueSlug,
} from "../utils/text.js";

const SORTS = {
  catalogue: { order: 1, name: 1 },
  name: { name: 1 },
  newest: { createdAt: -1 },
};

const SEARCH_FIELDS = [
  "name",
  "code",
  "capacity",
  "capType",
  "material",
  "colours",
];

async function buildFilter(query) {
  const filter = {};
  const search = toText(query.search, 80);
  if (search) {
    // Every word has to match somewhere, so "neo flip" and "1 L steel" both work
    filter.$and = search.split(/\s+/).map((word) => {
      const pattern = new RegExp(
        escapeRegex(word).replace(/^(\d+)([a-z]+)$/i, "$1\\s*$2"),
        "i",
      );
      return { $or: SEARCH_FIELDS.map((field) => ({ [field]: pattern })) };
    });
  }
  const categorySlug = toText(query.category);
  if (categorySlug) {
    const category = await Category.findOne({ slug: categorySlug });
    filter.category = category ? category._id : null;
  }
  for (const field of ["capacity", "material", "capType"]) {
    const value = toText(query[field]);
    if (value) filter[field] = value;
  }
  const colour = toText(query.colour);
  if (colour) filter.colours = colour;
  if (query.sets === "true") filter.packSize = { $gt: 1 };
  if (Number(query.packSize)) filter.packSize = Number(query.packSize);
  if (query.featured === "true") filter.isFeatured = true;
  return filter;
}

async function sendList(req, res, baseFilter) {
  const filter = { ...(await buildFilter(req.query)), ...baseFilter };
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 200);
  const page = Math.max(Math.floor(Number(req.query.page)) || 1, 1);
  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(SORTS[toText(req.query.sort)] || SORTS.catalogue)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("category", "name slug"),
    Product.countDocuments(filter),
  ]);
  res.json({
    products,
    total,
    page,
    pages: Math.max(Math.ceil(total / limit), 1),
  });
}

// ---------- Public ----------

export const listProducts = (req, res) =>
  sendList(req, res, { isActive: true });

export async function getFilterOptions(req, res) {
  const active = { isActive: true };
  const [capacities, capTypes, packSizes, colours, materials] =
    await Promise.all(
      ["capacity", "capType", "packSize", "colours", "material"].map((field) =>
        Product.distinct(field, active),
      ),
    );
  res.json({
    materials: materials.filter(Boolean),
    capacities: capacities
      .filter(Boolean)
      .sort((a, b) => capacityInMl(a) - capacityInMl(b)),
    capTypes: capTypes.filter(Boolean).sort(),
    packSizes: packSizes.filter(Boolean).sort((a, b) => a - b),
    colours: colours.filter(Boolean).sort(),
  });
}

export async function getProduct(req, res) {
  const product = await Product.findOne({
    slug: toText(req.params.slug),
    isActive: true,
  }).populate("category", "name slug");
  if (!product) throw new HttpError(404, "Product not found");
  const related = await Product.find({
    category: product.category._id,
    isActive: true,
    _id: { $ne: product._id },
  })
    .sort({ isFeatured: -1, order: 1 })
    .limit(4)
    .populate("category", "name slug");
  res.json({ product, related });
}

// ---------- Admin ----------

export const adminListProducts = (req, res) => sendList(req, res, {});

export async function adminGetProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");
  res.json(product);
}

// The form is multipart (it carries images), so the fields arrive as one JSON string
function readFields(req) {
  let body;
  try {
    body = JSON.parse(req.body?.data || "{}");
  } catch {
    throw new HttpError(400, "The product details could not be read");
  }
  return {
    fields: {
      name: toText(body.name, 120),
      code: toText(body.code, 40),
      category: toText(body.category),
      description: toText(body.description, 2000),
      capacity: toText(body.capacity, 40),
      packSize: Number(body.packSize) || null,
      material: toText(body.material, 80),
      capType: toText(body.capType, 80),
      colours: toList(body.colours),
      features: toList(body.features),
      specifications: (Array.isArray(body.specifications)
        ? body.specifications
        : []
      )
        .map((spec) => ({
          label: toText(spec?.label, 60),
          value: toText(spec?.value, 300),
        }))
        .filter((spec) => spec.label && spec.value),
      isFeatured: body.isFeatured === true,
      isActive: body.isActive !== false,
    },
    keepImages: toList(body.images),
  };
}

async function checkCategory(id) {
  if (!/^[a-f\d]{24}$/i.test(id) || !(await Category.exists({ _id: id }))) {
    throw new HttpError(400, "Choose a category");
  }
}

async function saveUploads(files = []) {
  const ids = [];
  try {
    for (const file of files)
      ids.push(await saveImage(file.buffer, file.originalname));
  } catch (err) {
    await deleteImages(ids);
    throw err;
  }
  return ids;
}

export async function createProduct(req, res) {
  const { fields } = readFields(req);
  if (!fields.name) throw new HttpError(400, "Product name is required");
  await checkCategory(fields.category);
  const last = await Product.findOne().sort({ order: -1 });
  const images = await saveUploads(req.files);
  try {
    const product = await Product.create({
      ...fields,
      images,
      slug: await uniqueSlug(Product, fields.name),
      order: (last?.order || 0) + 1,
    });
    res.status(201).json(product);
  } catch (err) {
    await deleteImages(images);
    throw err;
  }
}

export async function updateProduct(req, res) {
  const product = await Product.findById(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");
  const { fields, keepImages } = readFields(req);
  if (!fields.name) throw new HttpError(400, "Product name is required");
  await checkCategory(fields.category);

  const current = product.images.map(String);
  const kept = keepImages.filter((id) => current.includes(id));
  if (kept.length + (req.files?.length || 0) > MAX_IMAGES) {
    throw new HttpError(400, `A product can have up to ${MAX_IMAGES} images`);
  }
  if (fields.name !== product.name)
    fields.slug = await uniqueSlug(Product, fields.name, product._id);

  const added = await saveUploads(req.files);
  try {
    product.set({ ...fields, images: [...kept, ...added] });
    await product.save();
  } catch (err) {
    await deleteImages(added);
    throw err;
  }
  await deleteImages(current.filter((id) => !kept.includes(id)));
  res.json(product);
}

export async function deleteProduct(req, res) {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new HttpError(404, "Product not found");
  await deleteImages(product.images);
  res.json({ message: "Product deleted" });
}
