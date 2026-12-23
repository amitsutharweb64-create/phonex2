// The yellow "P-131 | 1 L" tag printed on every Phoenix product sheet
export default function CodeTag({ product, className = "" }) {
  const parts = [product.code, product.capacity].filter(Boolean);
  if (!parts.length) return null;
  return (
    <span
      className={`inline-block bg-tag px-2.5 py-1 text-sm font-bold whitespace-nowrap text-ink ${className}`}
    >
      {parts.join(" | ")}
    </span>
  );
}
