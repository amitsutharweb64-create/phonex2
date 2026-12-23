import { Link } from "react-router-dom";
import { FiPrinter } from "react-icons/fi";
import CodeTag from "../components/CodeTag.jsx";
import PageHeader from "../components/PageHeader.jsx";
import ProductImage from "../components/ProductImage.jsx";
import { ErrorState, Loading } from "../components/States.jsx";
import { useCompany } from "../context/CompanyContext.jsx";
import { useFetch } from "../lib/useFetch.js";

const CatalogueItem = ({ product }) => (
  <li className="break-inside-avoid">
    <div className="relative bg-studio">
      {/* Loaded up front, so every photo is there when the page is printed */}
      <ProductImage
        id={product.images[0]}
        alt=""
        className="aspect-[4/5] w-full p-2"
      />
      <CodeTag product={product} className="absolute top-0 left-0 text-xs" />
    </div>
    <Link
      to={`/products/${product.slug}`}
      className="mt-2 block leading-snug font-bold hover:text-flame"
    >
      {product.name}
    </Link>
    <p className="text-sm text-muted">
      {[product.packSize && `Set of ${product.packSize}`, product.capType]
        .filter(Boolean)
        .join(", ")}
    </p>
    {product.colours.length > 0 && (
      <p className="text-sm text-muted">{product.colours.join(", ")}</p>
    )}
  </li>
);

export default function Catalogue() {
  const { company } = useCompany();
  const { data: categories } = useFetch("/categories");
  const { data, error, loading, reload } = useFetch("/products?limit=200");

  const sections = (categories || [])
    .map((category) => ({
      ...category,
      products: (data?.products || []).filter(
        (product) => product.category?._id === category._id,
      ),
    }))
    .filter((section) => section.products.length);

  return (
    <>
      <title>{`Catalogue | ${company.companyName}`}</title>
      <PageHeader title="Product catalogue">
        <p>Every product on one page, ready to print or share.</p>
        <button
          type="button"
          className="btn btn-primary no-print mt-6"
          onClick={() => window.print()}
        >
          <FiPrinter aria-hidden="true" />
          Print or save as PDF
        </button>
        <p className="mt-4 hidden text-ink print:block">
          {[company.phones.join(", "), company.email, company.address]
            .filter(Boolean)
            .join(" | ")}
        </p>
      </PageHeader>

      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && loading && <Loading label="Loading catalogue" />}

      {sections.length > 0 && (
        <nav
          aria-label="Catalogue sections"
          className="no-print border-b border-line"
        >
          <ul className="wrap flex gap-6 overflow-x-auto py-4">
            {sections.map((section) => (
              <li key={section._id}>
                <a
                  href={`#${section.slug}`}
                  className="font-semibold whitespace-nowrap hover:text-flame"
                >
                  {section.name} ({section.products.length})
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="wrap pb-16">
        {sections.map((section) => (
          <section
            key={section._id}
            id={section.slug}
            className="scroll-mt-20 pt-12 print:pt-6"
          >
            <h2 className="mb-6 text-3xl">{section.name}</h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 lg:grid-cols-6 print:grid-cols-5">
              {section.products.map((product) => (
                <CatalogueItem key={product._id} product={product} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
