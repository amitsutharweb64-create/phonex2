import { FiAlertCircle } from "react-icons/fi";

export const Loading = ({ label = "Loading" }) => (
  <div role="status" className="grid min-h-60 place-items-center p-8">
    <div className="size-9 animate-spin rounded-full border-4 border-line border-t-flame" />
    <span className="sr-only">{label}</span>
  </div>
);

export const ErrorState = ({ error, onRetry }) => (
  <div
    role="alert"
    className="mx-auto grid max-w-md justify-items-center gap-4 px-4 py-16 text-center"
  >
    <FiAlertCircle aria-hidden="true" className="size-9 text-flame" />
    <p>{error.message}</p>
    {onRetry && (
      <button type="button" className="btn btn-outline" onClick={onRetry}>
        Try again
      </button>
    )}
  </div>
);

export const EmptyState = ({ title, children }) => (
  <div className="mx-auto grid max-w-md justify-items-center gap-4 px-4 py-16 text-center">
    <h2 className="text-xl">{title}</h2>
    {children}
  </div>
);

export const Notice = ({ tone = "error", children }) => (
  <p
    role={tone === "error" ? "alert" : "status"}
    className={`rounded-md border px-4 py-3 ${
      tone === "error"
        ? "border-red-300 bg-red-50 text-red-800"
        : "border-green-300 bg-green-50 text-green-900"
    }`}
  >
    {children}
  </p>
);
