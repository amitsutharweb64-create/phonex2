import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const { products } = JSON.parse(fs.readFileSync("assets/catalogue.json"));
const root = "assets/products/";
const files = fs
  .readdirSync(root, { recursive: true })
  .filter((f) => /\.(jpg|jpeg|webp|png|pdf|psd)$/i.test(f));
const manifest = products.map((p) => {
  const photos = p.images.map((f) =>
    typeof f === "string" ? f : "drive-" + f.drive + ".jpg",
  );
  const missing = photos.filter((f) => !files.includes(f));
  return {
    original: p.source,
    product: p.name,
    category: p.category,
    code: p.code,
    images: photos.map((f) => path.posix.join("backend/assets/products", f)),
    status: missing.length ? "missing files" : "mapped for seed",
    missing,
    missingFields: [
      "code",
      "capacity",
      "packSize",
      "colours",
      "capType",
      "material",
      "description",
    ].filter((k) => !p[k] || (Array.isArray(p[k]) && !p[k].length)),
  };
});
const unmatched = files.filter(
  (f) =>
    !manifest.some((m) => m.images.includes("backend/assets/products/" + f)),
);
const unique = new Set(
  files.map((f) =>
    createHash("sha256")
      .update(fs.readFileSync(root + f))
      .digest("hex"),
  ),
).size;
fs.mkdirSync("../assets", { recursive: true });
fs.writeFileSync(
  "../assets/manifest.json",
  JSON.stringify({ files: files.length, unique, unmatched, manifest }, null, 2),
);
console.log(files.length, unique, unmatched.length, manifest.length);
