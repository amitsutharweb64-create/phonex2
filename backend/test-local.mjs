if (process.env.RUN_LOCAL_QA !== "yes")
  throw Error(
    "Use an isolated local test database and set RUN_LOCAL_QA=yes to create and remove test records.",
  );
import assert from "node:assert/strict";
import fs from "node:fs";
const base = "http://127.0.0.1:5000/api";
let cookie = "";
async function request(path, method = "GET", body, expected = 200) {
  const f = body instanceof FormData;
  const r = await fetch(base + path, {
    method,
    headers: { cookie, ...(f ? {} : { "Content-Type": "application/json" }) },
    body: f ? body : JSON.stringify(body),
  });
  const result = await r.json();
  assert.equal(r.status, expected, path + JSON.stringify(result).slice(0, 140));
  if (r.headers.has("set-cookie"))
    cookie = r.headers.get("set-cookie").split(";")[0];
  return result;
}
await request("/admin/dashboard", "GET", undefined, 401);
await request("/auth/login", "POST", {
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
});
console.log("login", await request("/admin/dashboard").then((x) => x.products));
const data = await request("/products?limit=200");
for (const p of data.products)
  for (const id of p.images) {
    let r = await fetch(base + "/images/" + id);
    assert.equal(r.headers.get("content-type"), "image/webp");
    assert.ok((await r.arrayBuffer()).byteLength);
  }
console.log("images", data.products.flatMap((p) => p.images).length);
assert.equal(
  (await request("/products?search=P-131")).products[0].slug,
  "prime",
);
assert.ok(
  (await request("/products?category=jars")).products.every(
    (p) => p.category.slug === "jars",
  ),
);
assert.equal(
  (await request("/products?material=PET&capacity=500%20ml")).products[0]
    .capacity,
  "500 ml",
);
const form = new FormData(),
  file = new Blob([fs.readFileSync("../frontend/public/aqua.webp")], {
    type: "image/webp",
  });
let fields = {
  name: "QA " + Date.now(),
  category: data.products[0].category._id,
  colours: ["Blue"],
};
form.set("data", JSON.stringify(fields));
form.append("images", file, "a.webp");
let prod = await request("/admin/products", "POST", form, 201);
form.delete("images");
form.set(
  "data",
  JSON.stringify({
    ...fields,
    name: fields.name + " edit",
    images: prod.images,
  }),
);
let path = "/admin/products/" + prod._id;
let edit = await request(path, "PUT", form);
assert.ok(edit.name.endsWith("edit"));
assert.equal(edit.images.length, 1);
await request(path, "DELETE");
console.log("CRUD OK");
form.set("kind", "gallery");
form.set("title", "QA");
form.set("file", file, "photo.webp");
const media = await request("/admin/media", "POST", form, 201);
await request("/admin/media/" + media._id, "DELETE");
console.log("media OK");
await request("/enquiries", "POST", { type: "contact", phone: "1" }, 400);
