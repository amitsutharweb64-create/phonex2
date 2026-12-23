export const slugify = (text) =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const escapeRegex = (text) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Request values become plain strings here, so a query object such as
// { "$ne": "" } can never reach MongoDB.
export const toText = (value, max = 200) =>
  typeof value === "string" || typeof value === "number"
    ? String(value).trim().slice(0, max)
    : "";

export const toList = (value, maxItems = 40) =>
  (Array.isArray(value) ? value : [])
    .slice(0, maxItems)
    .map((item) => toText(item))
    .filter(Boolean);

// "500 ml" -> 500, "1 L" -> 1000. Used to sort capacities by real size.
export function capacityInMl(capacity) {
  const amount = parseFloat(capacity) || 0;
  return /\bl(it|t|$)/i.test(capacity) ? amount * 1000 : amount;
}

export async function uniqueSlug(Model, name, ignoreId) {
  const base = slugify(name) || "item";
  const others = ignoreId ? { _id: { $ne: ignoreId } } : {};
  let slug = base;
  for (let n = 2; await Model.exists({ ...others, slug }); n += 1)
    slug = `${base}-${n}`;
  return slug;
}
