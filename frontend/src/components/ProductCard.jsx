import { ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import ProductImage from "./ProductImage";
import { useSite } from "./Layout";
import { Add } from "./Shop";
import WhatsApp from "./WhatsAppButton";

const ease = [0.22, 1, 0.36, 1];

function cardMotion(reduced, index = 0) {
  if (reduced) return {};
  return {
    initial: { opacity: 0, y: 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.58, delay: Math.min(index * 0.045, 0.22), ease },
  };
}

function pointerTilt(event, reduced) {
  if (reduced || event.pointerType !== "mouse") return;
  const rect = event.currentTarget.getBoundingClientRect();
  event.currentTarget.style.setProperty(
    "--tilt",
    ((event.clientX - rect.left) / rect.width - 0.5) * 9 + "deg",
  );
}

export default function ProductCard({ product: p, variant = "default", index = 0 }) {
  const { set } = useSite();
  const reduced = useReducedMotion();
  const catalogue = variant === "catalogue";

  if (catalogue) {
    const details = [p.capacity, p.material, p.capType]
      .filter(Boolean)
      .slice(0, 3);

    return (
      <article className="catalogueProduct">
        <button
          type="button"
          className="catalogueProductMedia"
          onClick={() => set(p.slug)}
        >
          <span className="catalogueProductHalo" aria-hidden="true" />
          <ProductImage
            id={p.images[0]}
            loading="lazy"
            alt={p.name}
            className="catalogueProductImage"
          />
          <span className="catalogueProductTag">
            {p.category?.name || "Phoenix collection"}
          </span>
          <span className="catalogueProductQuickView">
            Quick view <ArrowUpRight aria-hidden="true" size={16} />
          </span>
        </button>
        <div className="catalogueProductBody">
          <p className="catalogueProductMeta">
            {p.code || p.capacity || "Phoenix Mouldings"}
          </p>
          <button
            type="button"
            className="catalogueProductTitle"
            onClick={() => set(p.slug)}
          >
            {p.name}
          </button>
          {details.length > 0 && (
            <p className="catalogueProductDetails">{details.join(" · ")}</p>
          )}
          <div className="catalogueProductActions">
            <Add p={p} />
            <WhatsApp
              items={[{ product: p, quantity: 1 }]}
              className="catalogueProductWhatsapp"
            >
              Enquire
            </WhatsApp>
          </div>
        </div>
      </article>
    );
  }

  return (
    <motion.article layout className="product" {...cardMotion(reduced, index)}>
      <button
        type="button"
        onPointerMove={(event) => pointerTilt(event, reduced)}
        className="shot"
        onClick={() => set(p.slug)}
      >
        <ProductImage id={p.images[0]} loading="lazy" alt={p.name} />
        {p.images[1] && <ProductImage id={p.images[1]} loading="lazy" alt="" />}
        <span>Quick View ↗</span>
      </button>
      <small>
        {[p.code, p.capacity, p.packSize && "Set of " + p.packSize]
          .filter(Boolean)
          .join(" · ")}
      </small>
      <button
        type="button"
        className="text-left font-bold text-lg mb-3"
        onClick={() => set(p.slug)}
      >
        {p.name}
      </button>
      <div className="flex gap-1 mt-auto">
        <Add p={p} />
        <WhatsApp items={[{ product: p, quantity: 1 }]}>
          <span className="sr-only">WhatsApp enquiry</span>
        </WhatsApp>
      </div>
    </motion.article>
  );
}

export const ProductGrid = ({
  products,
  className = "lg:grid-cols-4",
  variant = "default",
}) => (
  <div
    className={
      "grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-6 md:grid-cols-3 " + className
    }
  >
    {products.map((product, index) => (
      <ProductCard
        product={product}
        key={product._id}
        variant={variant}
        index={index}
      />
    ))}
  </div>
);
