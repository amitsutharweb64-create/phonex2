import ProductImage from "./ProductImage";
import { useSite } from "./Layout";
import { Add } from "./Shop";
import WhatsApp from "./WhatsAppButton";
import { motion } from "framer-motion";
export default function ProductCard({ product: p }) {
  const { set } = useSite();
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="product"
    >
      <button
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--tilt",
            ((e.clientX - r.left) / r.width - 0.5) * 10 + "deg",
          );
        }}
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
export const ProductGrid = ({ products, className = "lg:grid-cols-4" }) => (
  <div
    className={
      "grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-6 md:grid-cols-3 " + className
    }
  >
    {products.map((product) => (
      <ProductCard product={product} key={product._id} />
    ))}
  </div>
);
