import { useState } from "react";
import { ErrorState, Loading, Notice } from "../components/States.jsx";
import { useCompany } from "../context/CompanyContext.jsx";
import { api } from "../lib/api.js";
import { useFetch } from "../lib/useFetch.js";

const FIELDS = [
  ["companyName", "Company name", { required: true }],
  ["tagline", "Tagline"],
  ["phones", "Phone numbers, separated by commas"],
  [
    "whatsapp",
    "WhatsApp number with country code",
    { inputMode: "numeric", placeholder: "919876543210" },
  ],
  ["email", "Email", { type: "email" }],
  ["address", "Address"],
  ["mapUrl", "Google Maps link", { type: "url" }],
  ["socialUrl", "Social media link", { type: "url" }],
];

export default function SettingsAdmin() {
  const { data, error, reload } = useFetch("/settings");
  const { reloadCompany } = useCompany();
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    setSaving(true);
    setStatus(null);
    try {
      await api.put("/admin/settings", {
        ...form,
        phones: form.phones.split(","),
      });
      reloadCompany();
      setStatus({
        tone: "success",
        text: "Company details saved. The website is up to date.",
      });
    } catch (err) {
      setStatus({ tone: "error", text: err.message });
    }
    setSaving(false);
  };

  return (
    <>
      <h1 className="text-3xl">Company details</h1>
      <p className="mt-2 text-muted">
        Used in the header, footer, contact page and WhatsApp messages.
      </p>
      <form
        onSubmit={handleSubmit}
        className="mt-7 grid max-w-3xl gap-5 sm:grid-cols-2"
      >
        {FIELDS.map(([key, label, props]) => (
          <div key={key}>
            <label htmlFor={key} className="label">
              {label}
            </label>
            <input
              id={key}
              name={key}
              className="field"
              defaultValue={
                key === "phones" ? data.phones.join(", ") : data[key]
              }
              {...props}
            />
          </div>
        ))}
        <div className="sm:col-span-2">
          <label htmlFor="about" className="label">
            About the company
          </label>
          <textarea
            id="about"
            name="about"
            rows="4"
            maxLength={2000}
            className="field"
            defaultValue={data.about}
          />
        </div>
        <div className="grid gap-4 sm:col-span-2">
          {status && <Notice tone={status.tone}>{status.text}</Notice>}
          <button
            type="submit"
            className="btn btn-primary justify-self-start"
            disabled={saving}
          >
            {saving ? "Saving" : "Save details"}
          </button>
        </div>
      </form>
    </>
  );
}
