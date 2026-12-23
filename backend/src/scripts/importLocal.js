// npm run import -- "D:\path\to\folder"
//
// Imports product photos from a local folder arranged as:
//   <folder>/<Category>/<Product name>.jpg            one photo
//   <folder>/<Category>/<Product name>/<any>.jpg      several photos
//
// Only the name, category and photos are saved. Products stay hidden until an
// admin adds the verified details and switches them on.
import fs from "node:fs/promises";
import path from "node:path";
import { connectDB, disconnectDB } from "../config/db.js";
import { MAX_IMAGES } from "../middleware/upload.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { saveImage } from "../utils/imageStore.js";
import { slugify } from "../utils/text.js";

const IMAGE = /\.(jpe?g|png|webp)$/i;
const MAX_BYTES = 5 * 1024 * 1024;

const folder = process.argv[2] && path.resolve(process.argv[2]);
if (!folder) {
  console.error('Usage: npm run import -- "path/to/folder"');
  process.exit(1);
}

const list = (dir) => fs.readdir(dir, { withFileTypes: true });
const categoryFolders = (await list(folder)).filter((entry) =>
  entry.isDirectory(),
);
if (!categoryFolders.length) {
  console.error(
    "No category folders found. Expected <folder>/<Category>/<Product name>.jpg",
  );
  process.exit(1);
}

await connectDB();
let added = 0;
let skipped = 0;

for (const categoryFolder of categoryFolders) {
  const categoryPath = path.join(folder, categoryFolder.name);
  const slug = slugify(categoryFolder.name);
  const category =
    (await Category.findOne({ slug })) ||
    (await Category.create({ name: categoryFolder.name, slug, order: 100 }));

  for (const entry of await list(categoryPath)) {
    const entryPath = path.join(categoryPath, entry.name);
    let files = [];
    if (entry.isDirectory()) {
      files = (await fs.readdir(entryPath))
        .filter((name) => IMAGE.test(name))
        .sort()
        .map((name) => path.join(entryPath, name));
    } else if (IMAGE.test(entry.name)) {
      files = [entryPath];
    }
    if (!files.length) continue;

    const name = entry.isDirectory() ? entry.name : path.parse(entry.name).name;
    if (await Product.exists({ slug: slugify(name) })) {
      console.log(`  Skipped, already in the catalogue: ${name}`);
      skipped += 1;
      continue;
    }

    const images = [];
    for (const file of files.slice(0, MAX_IMAGES)) {
      const buffer = await fs.readFile(file);
      if (buffer.length > MAX_BYTES)
        console.warn(`  Over 5 MB, not imported: ${file}`);
      else images.push(await saveImage(buffer, path.basename(file)));
    }
    await Product.create({
      name,
      slug: slugify(name),
      category: category._id,
      images,
      isActive: false,
      order: 1000 + added,
      source: path.relative(folder, entryPath),
    });
    added += 1;
  }
}

console.log(
  `Imported ${added} hidden product(s), skipped ${skipped}. Review them in the admin panel.`,
);
await disconnectDB();
