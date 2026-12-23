export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav
      aria-label="Pages"
      className="mt-12 flex items-center justify-center gap-4"
    >
      <button
        type="button"
        className="btn btn-outline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </button>
      <span className="tabular-nums">
        Page {page} of {pages}
      </span>
      <button
        type="button"
        className="btn btn-outline"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
