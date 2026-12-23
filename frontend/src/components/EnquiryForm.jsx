import { useState } from "react";
import { api } from "../lib/api.js";
import { Notice } from "./States.jsx";

const FIELDS = [
  { name: "city", label: "City", required: true, maxLength: 80 },
  { name: "interest", label: "Product interest", maxLength: 120 },
  { name: "amount", label: "Required quantity", type: "number", min: 1 },
  {
    name: "name",
    label: "Name",
    required: true,
    autoComplete: "name",
    maxLength: 100,
  },
  {
    name: "company",
    label: "Company",
    autoComplete: "organization",
    maxLength: 120,
  },
  {
    name: "phone",
    label: "Phone",
    type: "tel",
    required: true,
    autoComplete: "tel",
    maxLength: 20,
  },
  {
    name: "email",
    label: "Email",
    type: "email",
    autoComplete: "email",
    maxLength: 150,
  },
];

// type is "contact" or "quotation". items is a list of { product, quantity }.
export default function EnquiryForm({
  type = "contact",
  items = [],
  onSuccess,
}) {
  const [status, setStatus] = useState({
    sending: false,
    error: "",
    sent: false,
  });
  const isQuotation = type === "quotation";
  const messageRequired = !isQuotation || !items.length;

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus({ sending: true, error: "", sent: false });
    try {
      await api.post("/enquiries", {
        ...Object.fromEntries(new FormData(form)),
        type,
        items,
      });
      form.reset();
      setStatus({ sending: false, error: "", sent: true });
      onSuccess?.();
    } catch (err) {
      setStatus({ sending: false, error: err.message, sent: false });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      {FIELDS.map(({ name, label, required, ...props }) => (
        <div key={name}>
          <label htmlFor={`enquiry-${name}`} className="label">
            {label}{" "}
            {!required && (
              <span className="font-normal text-muted">(optional)</span>
            )}
          </label>
          <input
            id={`enquiry-${name}`}
            name={name}
            required={required}
            className="field"
            {...props}
          />
        </div>
      ))}
      <div className="sm:col-span-2">
        <label htmlFor="enquiry-message" className="label">
          {isQuotation ? "Requirements" : "Message"}{" "}
          {!messageRequired && (
            <span className="font-normal text-muted">(optional)</span>
          )}
        </label>
        <textarea
          id="enquiry-message"
          name="message"
          rows="5"
          maxLength={2000}
          required={messageRequired}
          className="field"
          placeholder={
            isQuotation
              ? "Products, quantities, colours and delivery city"
              : undefined
          }
        />
      </div>
      {/* Hidden from people. Spam bots fill it in and are ignored. */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="grid gap-4 sm:col-span-2">
        {status.error && <Notice>{status.error}</Notice>}
        {status.sent && (
          <Notice tone="success">
            Thank you. We have your enquiry and will contact you soon.
          </Notice>
        )}
        <button
          type="submit"
          className="btn btn-primary w-full sm:w-auto sm:justify-self-start"
          disabled={status.sending}
        >
          {status.sending
            ? "Sending"
            : isQuotation
              ? "Request quotation"
              : "Send message"}
        </button>
      </div>
    </form>
  );
}
