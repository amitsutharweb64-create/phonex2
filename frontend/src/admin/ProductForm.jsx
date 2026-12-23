import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FiPlus, FiX } from "react-icons/fi";
import { ErrorState, Loading, Notice } from "../components/States.jsx";
import { api, imageUrl } from "../lib/api.js";
import { useFetch } from "../lib/useFetch.js";

const MAX_IMAGES = 8;
const MAX_BYTES = 5 * 1024 * 1024;

const TEXT_FIELDS = [
  ["name", "Product name", { required: true, maxLength: 120 }],
  ["code", "Product code", { maxLength: 40, placeholder: "P-131" }],
  ["capacity", "Capacity", { maxLength: 40, placeholder: "500 ml or 1 L" }],
  ["packSize", "Pieces per set", { type: "number", min: 1 }],
  ["material", "Material", { maxLength: 80 }],
  ["capType", "Cap or lid", { maxLength: 80 }],
];

const BLANK = {
  name: "",
  code: "",
  category: "",
  capacity: "",
  packSize: "",
  material: "",
  capType: "",
  description: "",
  colours: "",
  features: "",
  specifications: [],
  isFeatured: false,
  isActive: true,
};

const toForm = (product) => ({
  ...BLANK,
  ...Object.fromEntries(
    Object.keys(BLANK).map((key) => [key, product[key] ?? BLANK[key]]),
  ),
  colours: product.colours.join(", "),
  features: product.features.join("\n"),
});

const split = (text, separator) =>
  text
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);

// photos is an ordered list: saved ones hold an id, new ones hold a file and a preview
function PhotoPicker({ photos, setPhotos, setError }) {
  const addFiles = (event) => {
    const files = [...event.target.files];
    event.target.value = "";
    if (files.some((file) => file.size > MAX_BYTES))
      return setError("Each image must be 5 MB or smaller");
    if (photos.length + files.length > MAX_IMAGES)
      return setError(`A product can have up to ${MAX_IMAGES} images`);
    setError("");
    return setPhotos([
      ...photos,
      ...files.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
  };

  const remove = (photo) => {
    if (photo.preview) URL.revokeObjectURL(photo.preview);
    setPhotos(photos.filter((item) => item !== photo));
  };

  return (
    <div>
      <p className="label">Photos</p>
      <p className="mb-3 text-sm text-muted">
        JPG, PNG or WebP, up to 5 MB each. The first photo is the cover. Saved
        photos stay ahead of new ones.
      </p>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {photos.map((photo, index) => (
          <li
            key={photo.id || photo.preview}
            className="relative border border-line bg-studio"
          >
            <img
              src={photo.preview || imageUrl(photo.id)}
              alt={index === 0 ? "Cover photo" : `Photo ${index + 1}`}
              className="aspect-square w-full object-contain"
            />
            <button
              type="button"
              aria-label={`Remove photo ${index + 1}`}
              className="absolute top-0 right-0 grid size-9 place-items-center bg-white/95 hover:text-red-700"
              onClick={() => remove(photo)}
            >
              <FiX />
            </button>
            {photo.id && index > 0 && (
              <button
                type="button"
                className="w-full bg-white py-1.5 text-sm font-semibold hover:text-flame"
                onClick={() =>
                  setPhotos([photo, ...photos.filter((item) => item !== photo)])
                }
              >
                Make cover
              </button>
            )}
          </li>
        ))}
        {photos.length < MAX_IMAGES && (
          <li>
            <label className="grid aspect-square cursor-pointer place-items-center content-center gap-1 border-2 border-dashed border-ink/30 text-center text-sm font-semibold hover:border-flame has-focus-visible:outline-2 has-focus-visible:outline-flame">
              <FiPlus aria-hidden="true" className="size-5" />
              Add photos
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="sr-only"
                onChange={addFiles}
              />
            </label>
          </li>
        )}
      </ul>
    </div>
  );
}

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: categories } = useFetch("/admin/categories");
  const {
    data: product,
    error: loadError,
    reload,
  } = useFetch(id ? `/admin/products/${id}` : null);
  const [form, setForm] = useState(BLANK);
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!product) return;
    setForm(toForm(product));
    setPhotos(product.images.map((imageId) => ({ id: imageId })));
  }, [product]);

  if (loadError) return <ErrorState error={loadError} onRetry={reload} />;
  if (!categories || (id && !product)) return <Loading />;

  const set = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));
  const setSpec = (index, key, value) =>
    set(
      "specifications",
      form.specifications.map((spec, i) =>
        i === index ? { ...spec, [key]: value } : spec,
      ),
    );

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    const body = new FormData();
    body.append(
      "data",
      JSON.stringify({
        ...form,
        colours: split(form.colours, ","),
        features: split(form.features, "\n"),
        images: photos.filter((photo) => photo.id).map((photo) => photo.id),
      }),
    );
    photos
      .filter((photo) => photo.file)
      .forEach((photo) => body.append("images", photo.file));
    try {
      await (id
        ? api.put(`/admin/products/${id}`, body)
        : api.post("/admin/products", body));
      navigate("/admin/products");
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <>
      <h1 className="text-3xl">
        {id ? `Edit ${product.name}` : "Add product"}
      </h1>
      <p className="mt-2 text-muted">
        Leave a field empty when the detail is not confirmed. Empty fields are
        not shown on the website.
      </p>
      <form onSubmit={handleSubmit} className="mt-7 grid max-w-3xl gap-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {TEXT_FIELDS.map(([key, label, props]) => (
            <div key={key}>
              <label htmlFor={key} className="label">
                {label}
              </label>
              <input
                id={key}
                className="field"
                value={form[key]}
                onChange={(event) => set(key, event.target.value)}
                {...props}
              />
            </div>
          ))}
          <div>
            <label htmlFor="category" className="label">
              Category
            </label>
            <select
              id="category"
              required
              className="field"
              value={form.category}
              onChange={(event) => set("category", event.target.value)}
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="colours" className="label">
              Colours, separated by commas
            </label>
            <input
              id="colours"
              className="field"
              value={form.colours}
              onChange={(event) => set("colours", event.target.value)}
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="label">
            Description
          </label>
          <textarea
            id="description"
            rows="3"
            maxLength={2000}
            className="field"
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="features" className="label">
            Features, one per line
          </label>
          <textarea
            id="features"
            rows="4"
            className="field"
            value={form.features}
            onChange={(event) => set("features", event.target.value)}
          />
        </div>

        <fieldset>
          <legend className="label">Other specifications</legend>
          <div className="grid gap-3">
            {form.specifications.map((spec, index) => (
              // eslint-disable-next-line react/no-array-index-key
              <div key={index} className="flex gap-2">
                <input
                  aria-label="Specification name"
                  placeholder="Height"
                  className="field w-2/5"
                  value={spec.label}
                  onChange={(event) =>
                    setSpec(index, "label", event.target.value)
                  }
                />
                <input
                  aria-label="Specification value"
                  placeholder="12 inches"
                  className="field flex-1"
                  value={spec.value}
                  onChange={(event) =>
                    setSpec(index, "value", event.target.value)
                  }
                />
                <button
                  type="button"
                  aria-label="Remove specification"
                  className="grid w-11 shrink-0 place-items-center hover:text-red-700"
                  onClick={() =>
                    set(
                      "specifications",
                      form.specifications.filter((_, i) => i !== index),
                    )
                  }
                >
                  <FiX />
                </button>
              </div>
            ))}
            <button
              type="button"
              className="btn btn-outline justify-self-start"
              onClick={() =>
                set("specifications", [
                  ...form.specifications,
                  { label: "", value: "" },
                ])
              }
            >
              <FiPlus aria-hidden="true" />
              Add specification
            </button>
          </div>
        </fieldset>

        <PhotoPicker
          photos={photos}
          setPhotos={setPhotos}
          setError={setError}
        />

        <div className="flex flex-wrap gap-x-8 gap-y-3">
          {[
            ["isActive", "Show on website"],
            ["isFeatured", "Feature on home page"],
          ].map(([key, label]) => (
            <label
              key={key}
              className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold"
            >
              <input
                type="checkbox"
                className="size-5 accent-flame"
                checked={form[key]}
                onChange={(event) => set(key, event.target.checked)}
              />
              {label}
            </label>
          ))}
        </div>

        {error && <Notice>{error}</Notice>}
        <div className="flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving" : "Save product"}
          </button>
          <Link to="/admin/products" className="btn btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </>
  );
}
