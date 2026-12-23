import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Pagination from "../components/Pagination.jsx";
import { ErrorState, Loading, Notice } from "../components/States.jsx";
import { api } from "../lib/api.js";
import { useFetch } from "../lib/useFetch.js";
import { STATUS_LABELS, TYPE_LABELS, formatDate } from "./enquiryLabels.js";

function EnquiryItem({ enquiry, onStatus, onDelete }) {
  return (
    <li className="border border-line p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg">{enquiry.name || "WhatsApp visitor"}</h2>
          <p className="text-sm text-muted">
            {TYPE_LABELS[enquiry.type]}, {formatDate(enquiry.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          <select
            aria-label="Status"
            className={`field w-36 ${enquiry.status === "new" ? "bg-tag font-semibold" : ""}`}
            value={enquiry.status}
            onChange={(event) => onStatus(enquiry, event.target.value)}
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-danger px-4"
            onClick={() => onDelete(enquiry)}
          >
            Delete
          </button>
        </div>
      </div>

      <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
        {enquiry.company && <span>{enquiry.company}</span>}
        {enquiry.phone && (
          <a
            href={`tel:${enquiry.phone.replace(/[^\d+]/g, "")}`}
            className="link"
          >
            {enquiry.phone}
          </a>
        )}
        {enquiry.email && (
          <a href={`mailto:${enquiry.email}`} className="link break-all">
            {enquiry.email}
          </a>
        )}
      </p>
      {enquiry.type === "whatsapp" && (
        <p className="mt-2 text-muted">
          Opened WhatsApp with this list. Look for the message in your WhatsApp
          chats.
        </p>
      )}
      {enquiry.message && (
        <p className="mt-3 break-words whitespace-pre-wrap">
          {enquiry.message}
        </p>
      )}
      {enquiry.items.length > 0 && (
        <table className="mt-4 w-full text-left">
          <thead className="text-sm text-muted">
            <tr>
              <th className="py-1 font-medium">Product</th>
              <th className="py-1 text-right font-medium">Quantity</th>
            </tr>
          </thead>
          <tbody>
            {enquiry.items.map((item) => (
              <tr
                key={item.product + item.colour + item.variant}
                className="border-t border-line"
              >
                <td className="py-2">
                  {[
                    item.name,
                    item.code,
                    item.capacity,
                    item.variant,
                    item.colour,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </td>
                <td className="py-2 text-right tabular-nums">
                  {item.quantity.toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </li>
  );
}

export default function EnquiriesAdmin() {
  const [params, setParams] = useSearchParams();
  const [message, setMessage] = useState("");
  const { data, error, loading, reload } = useFetch(
    `/admin/enquiries?${params}`,
  );

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next);
  };

  const run = async (action) => {
    setMessage("");
    try {
      await action();
      reload();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const filters = [
    ["type", "All types", TYPE_LABELS],
    ["status", "All statuses", STATUS_LABELS],
  ];

  return (
    <>
      <h1 className="text-3xl">Enquiries</h1>
      <div className="mt-6 mb-5 flex flex-wrap gap-3">
        {filters.map(([key, allLabel, labels]) => (
          <select
            key={key}
            aria-label={allLabel}
            className="field w-44"
            value={params.get(key) || ""}
            onChange={(event) => setParam(key, event.target.value)}
          >
            <option value="">{allLabel}</option>
            {Object.entries(labels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        ))}
      </div>
      {message && <Notice>{message}</Notice>}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && loading && <Loading />}
      {data && (
        <>
          {data.total === 0 ? (
            <p className="border border-line p-6 text-muted">
              No enquiries here yet.
            </p>
          ) : (
            <ul className="grid gap-4">
              {data.enquiries.map((enquiry) => (
                <EnquiryItem
                  key={enquiry._id}
                  enquiry={enquiry}
                  onStatus={({ _id }, status) =>
                    run(() => api.patch(`/admin/enquiries/${_id}`, { status }))
                  }
                  onDelete={({ _id }) => {
                    if (
                      window.confirm(
                        "Delete this enquiry? This cannot be undone.",
                      )
                    )
                      run(() => api.delete(`/admin/enquiries/${_id}`));
                  }}
                />
              ))}
            </ul>
          )}
          <Pagination
            page={data.page}
            pages={data.pages}
            onChange={(page) => setParam("page", String(page))}
          />
        </>
      )}
    </>
  );
}
