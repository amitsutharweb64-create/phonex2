import { useState } from "react";
import axios from "axios";
import { useFetch } from "../lib/useFetch";
import { imageUrl } from "../lib/api";
export default function Media() {
  const { data, reload, error } = useFetch("/media"),
    { data: cats } = useFetch("/categories");
  const [kind, k] = useState("hero"),
    [message, m] = useState(""),
    [busy, b] = useState(false);
  async function change(e, id) {
    e.preventDefault();
    if (id && !confirm("Remove this file?")) return;
    const form = e.currentTarget;
    b(true);
    m("");
    try {
      if (id) await axios.delete("/api/admin/media/" + id);
      else {
        await axios.post("/api/admin/media", new FormData(form));
        form.reset();
        k("hero");
      }
      reload();
      m("Website updated.");
    } catch (x) {
      m(x.response?.data?.message || x.message);
    } finally {
      b(false);
    }
  }
  return (
    <>
      <h1 className="text-3xl">Website media</h1>
      <p className="my-4">
        The newest logo, catalogue or banner replaces the previous one. Uploaded
        slides and gallery images replace the default selection. Remove them to
        restore defaults.
      </p>
      <form className="grid sm:grid-cols-2 gap-4" onSubmit={(e) => change(e)}>
        <label>
          Placement
          <select
            className="field"
            name="kind"
            value={kind}
            onChange={(e) => k(e.target.value)}
          >
            {Object.entries({
              hero: "Hero slide",
              banner: "Bulk order banner",
              logo: "Logo",
              gallery: "Home gallery",
              factory: "Factory gallery",
              catalogue: "Catalogue PDF",
            }).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Title / image description
          <input
            className="field"
            required
            maxLength={kind === "hero" ? 24 : 100}
            name="title"
          />
        </label>
        {kind === "hero" && (
          <label>
            Collection
            <select className="field" required name="category">
              {cats?.map((c) => (
                <option value={c.slug} key={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          {kind === "catalogue" ? "PDF" : "JPG, PNG or WebP"} · up to 16 MB
          <input
            className="field"
            type="file"
            name="file"
            required
            accept={kind === "catalogue" ? ".pdf" : ".jpg,.jpeg,.webp,.png"}
          />
        </label>
        <button className="btn btn-primary" disabled={busy}>
          Upload
        </button>
      </form>
      <p role="status" className="my-6">
        {message || error?.message}
      </p>
      {data?.map((x) => (
        <div
          className="flex items-center gap-4 border-t border-line py-4"
          key={x._id}
        >
          {x.kind === "catalogue" ? (
            <a className="link" href={imageUrl(x.file)}>
              PDF
            </a>
          ) : (
            <img
              className="size-20 object-contain"
              src={imageUrl(x.file)}
              alt=""
            />
          )}
          <div className="grow">
            {x.kind} · {x.title}
          </div>
          <button
            className="btn btn-danger"
            disabled={busy}
            onClick={(e) => change(e, x._id)}
          >
            Remove
          </button>
        </div>
      ))}
    </>
  );
}
