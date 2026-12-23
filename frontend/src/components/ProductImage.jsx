import { useState } from "react";
import { FiImage } from "react-icons/fi";
import { imageUrl } from "../lib/api.js";

export default function ProductImage({ id, alt, className = "", ...props }) {
  const [failedId, setFailedId] = useState(null);
  if (!id || failedId === id) {
    return (
      <div
        className={`grid place-items-center text-center text-sm text-muted ${className}`}
      >
        <span className="grid justify-items-center gap-2">
          <FiImage aria-hidden="true" className="size-7" />
          Photo coming soon
        </span>
      </div>
    );
  }
  return (
    <img
      src={imageUrl(id)}
      alt={alt}
      className={`object-contain ${className}`}
      onError={() => setFailedId(id)}
      {...props}
    />
  );
}
