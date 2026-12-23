// npm run seed         Loads assets/catalogue.json. Existing products are left alone.
// npm run seed:fresh   Deletes all products and categories first, then loads them again.
import fs from "node:fs/promises";
import path from "node:path";
import { connectDB, disconnectDB } from "../config/db.js";
import { BACKEND_ROOT } from "../config/env.js";
import Category from "../models/Category.js";
import CompanySettings from "../models/CompanySettings.js";
import Product from "../models/Product.js";
import { ensureAdmin } from "../utils/ensureAdmin.js";
import { deleteImages, saveImage } from "../utils/imageStore.js";

const ASSETS = path.join(BACKEND_ROOT, "assets");
const PRODUCT_IMAGES = path.join(ASSETS, "products");

// An image is a file name in assets/products, or { drive: "<file id>" } for a
// poster that is downloaded from the shared Google Drive once and kept locally.
async function readImage(image) {
  if (typeof image === "string") {
    return {
      name: image,
      buffer: await fs.readFile(path.join(PRODUCT_IMAGES, image)),
    };
  }
  const name = `drive-${image.drive}.jpg`;
  const file = path.join(PRODUCT_IMAGES, name);
  const saved = await fs.readFile(file).catch(() => null);
  if (saved) return { name, buffer: saved };

  const response = await fetch(
    `https://lh3.googleusercontent.com/d/${image.drive}=w1400`,
    {
      signal: AbortSignal.timeout(30000),
    },
  );
  if (
    !response.ok ||
    !response.headers.get("content-type")?.startsWith("image/")
  ) {
    throw new Error(`Google Drive answered ${response.status}`);
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(file, buffer);
  return { name, buffer };
}

async function storeImages(product) {
  const ids = [];
  const seen = new Set();
  for (const image of product.images) {
    try {
      const { name, buffer } = await readImage(image);
      if (seen.has(name)) continue;
      seen.add(name);
      ids.push(await saveImage(buffer, name));
    } catch (err) {
      console.warn(`  Image missing for ${product.name}: ${err.message}`);
    }
  }
  return ids;
}

const catalogue = JSON.parse(
  await fs.readFile(path.join(ASSETS, "catalogue.json"), "utf8"),
);
await connectDB();

if (process.argv.includes("--fresh")) {
  for (const product of await Product.find())
    await deleteImages(product.images);
  await Product.deleteMany({});
  await Category.deleteMany({});
  console.log("Existing products and categories removed");
}

const categoryIds = {};
for (const data of catalogue.categories) {
  const category =
    (await Category.findOne({ slug: data.slug })) ||
    (await Category.create(data));
  categoryIds[data.slug] = category._id;
}

let added = 0;
let repaired = 0;
for (const [index, data] of catalogue.products.entries()) {
  const existing = await Product.findOne({ slug: data.slug });
  if (!existing) {
    await Product.create({
      ...data,
      category: categoryIds[data.category],
      images: await storeImages(data),
      order: index + 1,
    });
    added += 1;
  } else if (!existing.images.length) {
    // Fills in photos that could not be downloaded on an earlier run
    existing.images = await storeImages(data);
    await existing.save();
    if (existing.images.length) repaired += 1;
  }
}

if (!(await CompanySettings.findOne({ key: "company" }))) {
  await CompanySettings.create({ key: "company", ...catalogue.settings });
}

console.log(
  `Products added: ${added}. Photos repaired: ${repaired}. Total: ${await Product.countDocuments()}`,
);
console.log(await ensureAdmin({ resetPassword: false }));
await disconnectDB();
