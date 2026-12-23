import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { HttpError } from "../utils/httpError.js";
import { toText, uniqueSlug } from "../utils/text.js";

async function withCounts(productFilter) {
  const categories = await Category.find().sort({ order: 1, name: 1 });
  return Promise.all(
    categories.map(async (category) => {
      const filter = { ...productFilter, category: category._id };
      const [count, cover] = await Promise.all([
        Product.countDocuments(filter),
        Product.findOne({ ...filter, "images.0": { $exists: true } }).sort({
          isFeatured: -1,
          order: 1,
        }),
      ]);
      return { ...category.toObject(), count, cover: cover?.images[0] || null };
    }),
  );
}

export const listCategories = async (req, res) =>
  res.json(await withCounts({ isActive: true }));
export const adminListCategories = async (req, res) =>
  res.json(await withCounts({}));

const readFields = (body) => ({
  name: toText(body?.name, 60),
  description: toText(body?.description, 300),
  order: Number(body?.order) || 0,
});

export async function createCategory(req, res) {
  const fields = readFields(req.body);
  if (!fields.name) throw new HttpError(400, "Category name is required");
  res
    .status(201)
    .json(
      await Category.create({
        ...fields,
        slug: await uniqueSlug(Category, fields.name),
      }),
    );
}

export async function updateCategory(req, res) {
  const category = await Category.findById(req.params.id);
  if (!category) throw new HttpError(404, "Category not found");
  const fields = readFields(req.body);
  if (!fields.name) throw new HttpError(400, "Category name is required");
  if (fields.name !== category.name)
    fields.slug = await uniqueSlug(Category, fields.name, category._id);
  category.set(fields);
  res.json(await category.save());
}

export async function deleteCategory(req, res) {
  const count = await Product.countDocuments({ category: req.params.id });
  if (count)
    throw new HttpError(
      409,
      `Move or delete the ${count} product(s) in this category first`,
    );
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new HttpError(404, "Category not found");
  res.json({ message: "Category deleted" });
}
