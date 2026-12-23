import { useEffect, useRef, useState } from "react";
import { FiCheck, FiPlus } from "react-icons/fi";
import { useCart } from "../context/CartContext.jsx";

export default function AddToCartButton({
  product,
  quantity = 1,
  className = "",
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const handleClick = () => {
    addItem(product, quantity);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1800);
  };

  return (
    <button type="button" className={`btn ${className}`} onClick={handleClick}>
      {added ? <FiCheck aria-hidden="true" /> : <FiPlus aria-hidden="true" />}
      <span aria-live="polite">{added ? "Added to cart" : "Add to cart"}</span>
      <span className="sr-only">: {product.name}</span>
    </button>
  );
}
