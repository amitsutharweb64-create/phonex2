import { useEffect, useState } from "react";
import { FiMinus, FiPlus } from "react-icons/fi";
import { MAX_QUANTITY } from "../context/CartContext.jsx";

const stepClass =
  "grid w-11 place-items-center hover:bg-studio disabled:opacity-40";

export default function QuantityInput({ value, onChange, label = "Quantity" }) {
  // A local draft lets people clear the box while they type a new number
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);

  const commit = (next) => {
    const quantity = Math.min(
      Math.max(Math.floor(Number(next)) || 1, 1),
      MAX_QUANTITY,
    );
    setDraft(String(quantity));
    onChange(quantity);
  };

  return (
    <div className="inline-flex h-11 overflow-hidden rounded-md border border-ink/30 bg-white">
      <button
        type="button"
        className={stepClass}
        aria-label={`Decrease ${label}`}
        disabled={value <= 1}
        onClick={() => commit(value - 1)}
      >
        <FiMinus aria-hidden="true" />
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        className="w-18 border-x border-line text-center font-semibold tabular-nums"
        value={draft}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "");
          setDraft(digits);
          if (Number(digits) >= 1)
            onChange(Math.min(Number(digits), MAX_QUANTITY));
        }}
        onBlur={() => commit(draft)}
      />
      <button
        type="button"
        className={stepClass}
        aria-label={`Increase ${label}`}
        onClick={() => commit(value + 1)}
      >
        <FiPlus aria-hidden="true" />
      </button>
    </div>
  );
}
