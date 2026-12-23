import { useState } from "react";
import { ErrorState, Loading, Notice } from "../components/States.jsx";
import { api } from "../lib/api.js";
import { useFetch } from "../lib/useFetch.js";

const BLANK = { name: "", description: "", order: 0 };

export default function CategoriesAdmin() {
  const { data, error, reload } = useFetch("/admin/categories");
  const [form, setForm] = useState(BLANK);
  const [message, setMessage] = useState(null);

  const set = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const run = async (action, success) => {
    setMessage(null);
    try {
      await action();
      setForm(BLANK);
      setMessage({ tone: "success", text: success });
      reload();
    } catch (err) {
      setMessage({ tone: "error", text: err.message });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const { _id: id, name, description, order } = form;
    const body = { name, description, order };
    run(
      () =>
        id
          ? api.put(`/admin/categories/${id}`, body)
          : api.post("/admin/categories", body),
      id ? "Category saved" : "Category added",
    );
  };

  const remove = (category) => {
    if (window.confirm(`Delete the category ${category.name}?`)) {
      run(
        () => api.delete(`/admin/categories/${category._id}`),
        "Category deleted",
      );
    }
  };

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <h1 className="text-3xl">Categories</h1>
      <div className="mt-7 grid items-start gap-10 lg:grid-cols-[1.5fr_1fr]">
        <ul className="border-t border-line">
          {data.map((category) => (
            <li
              key={category._id}
              className="flex flex-wrap items-center gap-3 border-b border-line py-4"
            >
              <div className="min-w-48 flex-1">
                <p className="font-semibold">{category.name}</p>
                <p className="text-sm text-muted">
                  {category.count} products. {category.description}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-outline px-4"
                onClick={() => setForm(category)}
              >
                Edit<span className="sr-only"> {category.name}</span>
              </button>
              <button
                type="button"
                className="btn btn-danger px-4"
                onClick={() => remove(category)}
              >
                Delete<span className="sr-only"> {category.name}</span>
              </button>
            </li>
          ))}
          {data.length === 0 && (
            <li className="py-6 text-muted">
              Add a category to start building the catalogue.
            </li>
          )}
        </ul>

        <form
          onSubmit={handleSubmit}
          className="grid gap-4 border border-line p-5"
        >
          <h2 className="text-xl">
            {form._id ? "Edit category" : "Add category"}
          </h2>
          <div>
            <label htmlFor="name" className="label">
              Name
            </label>
            <input
              id="name"
              required
              maxLength={60}
              className="field"
              value={form.name}
              onChange={(event) => set("name", event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="description" className="label">
              Description
            </label>
            <textarea
              id="description"
              rows="3"
              maxLength={300}
              className="field"
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="order" className="label">
              Position (lowest first)
            </label>
            <input
              id="order"
              type="number"
              className="field"
              value={form.order}
              onChange={(event) => set("order", event.target.value)}
            />
          </div>
          {message && <Notice tone={message.tone}>{message.text}</Notice>}
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary">
              {form._id ? "Save category" : "Add category"}
            </button>
            {form._id && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setForm(BLANK)}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
