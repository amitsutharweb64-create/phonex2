import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import AddToCartButton from "../components/AddToCartButton.jsx";
import CodeTag from "../components/CodeTag.jsx";
import { ProductGrid } from "../components/ProductCard.jsx";
import ProductImage from "../components/ProductImage.jsx";
import QuantityInput from "../components/QuantityInput.jsx";
import { EmptyState, ErrorState, Loading } from "../components/States.jsx";
import WhatsAppButton from "../components/WhatsAppButton.jsx";
import { useCompany } from "../context/CompanyContext.jsx";
import { useFetch } from "../lib/useFetch.js";

function Gallery({ product }) {
  const [selected, setSelected] = useState(0);
  const total = product.images.length;
  return (
    <div className="grid content-start gap-3">
      <ProductImage
        id={product.images[selected]}
        alt={
          total > 1
            ? `${product.name}, photo ${selected + 1} of ${total}`
            : product.name
        }
        className="aspect-square w-full bg-studio lg:aspect-[5/6]"
      />
      {total > 1 && (
        <ul className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {product.images.map((id, index) => (
            <li key={id}>
              <button
                type="button"
                aria-label={`Show photo ${index + 1}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className={`block w-full border-2 bg-studio ${index === selected ? "border-flame" : "border-transparent hover:border-ink/30"}`}
              >
                <ProductImage id={id} alt="" className="aspect-square w-full" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Only verified values are stored, so rows without a value are left out
const specRows = (product) =>
  [
    ["Product code", product.code],
    ["Category", product.category?.name],
    ["Capacity", product.capacity],
    ["Pack", product.packSize && `Set of ${product.packSize}`],
    ["Material", product.material],
    [product.category?.slug === "jars" ? "Lid" : "Cap", product.capType],
    ["Colours", product.colours.join(", ")],
    ...product.specifications.map(({ label, value }) => [label, value]),
  ].filter(([, value]) => value);

export default function ProductDetails() {
  const { slug } = useParams();
  const { company } = useCompany();
  const { data, error, loading, reload } = useFetch(
    `/products/${encodeURIComponent(slug)}`,
  );
  const [quantity, setQuantity] = useState(1);
  useEffect(() => setQuantity(1), [slug]);

  if (error?.status === 404) {
    return (
      <EmptyState title="This product is not in the catalogue">
        <Link to="/products" className="btn btn-primary">
          Browse products
        </Link>
      </EmptyState>
    );
  }
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (loading || !data) return <Loading label="Loading product" />;

  const { product, related } = data;
  return (
    <>
      <title>{`${product.name} | ${company.companyName}`}</title>
      <div className="wrap py-6 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-6 text-muted">
          <Link to="/products" className="hover:text-flame">
            Products
          </Link>
          {" / "}
          <Link
            to={`/products?category=${product.category.slug}`}
            className="hover:text-flame"
          >
            {product.category.name}
          </Link>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <Gallery key={product._id} product={product} />
          <div>
            <CodeTag product={product} className="text-base" />
            <h1 className="mt-3 text-3xl sm:text-5xl">{product.name}</h1>
            {product.description && (
              <p className="mt-4 text-lg text-muted">{product.description}</p>
            )}

            <dl className="mt-7 border-t border-line">
              {specRows(product).map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[8.5rem_1fr] gap-4 border-b border-line py-3"
                >
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>

            {product.features.length > 0 && (
              <>
                <h2 className="mt-7 text-lg">Features</h2>
                <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-flame">
                  {product.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </>
            )}

            <div className="mt-8">
              <p className="label">Quantity</p>
              <div className="flex flex-wrap gap-3">
                <QuantityInput value={quantity} onChange={setQuantity} />
                <AddToCartButton
                  product={product}
                  quantity={quantity}
                  className="btn-primary flex-1 sm:flex-none"
                />
                <WhatsAppButton
                  items={[{ product, quantity }]}
                  className="w-full sm:w-auto"
                >
                  Enquire on WhatsApp
                </WhatsAppButton>
              </div>
              <p className="mt-4 text-muted">
                Prices are shared by quotation. Contact us for details that are
                not listed here.
              </p>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-6 text-2xl sm:text-3xl">
              More {product.category.name.toLowerCase()}
            </h2>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </>
  );
}
