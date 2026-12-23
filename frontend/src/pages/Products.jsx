import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiFilter, FiSearch } from "react-icons/fi";
import PageHeader from "../components/PageHeader.jsx";
import Pagination from "../components/Pagination.jsx";
import { ProductGrid } from "../components/ProductCard.jsx";
import { EmptyState, ErrorState, Loading } from "../components/States.jsx";
import { useCompany } from "../context/CompanyContext.jsx";
import { useFetch } from "../lib/useFetch.js";

const FILTER_KEYS = [
  "sets",
  "material",
  "category",
  "capacity",
  "packSize",
  "capType",
  "colour",
];

function SearchBox({ value, onSearch }) {
  const [text, setText] = useState(value);
  const latest = useRef(onSearch);
  latest.current = onSearch;
  useEffect(() => setText(value), [value]);

  // Searches shortly after typing stops
  useEffect(() => {
    if (text.trim() === value) return undefined;
    const timer = setTimeout(() => latest.current(text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text, value]);

  return (
    <form
      role="search"
      className="relative flex-1"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(text.trim());
      }}
    >
      <FiSearch
        aria-hidden="true"
        className="absolute top-3.5 left-3.5 text-muted"
      />
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search by name, code, cap or colour"
        className="field pl-10"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </form>
  );
}

function FilterSelect({ id, label, value, options, onChange }) {
  return (
    <div>
      <label htmlFor={`filter-${id}`} className="label">
        {label}
      </label>
      <select
        id={`filter-${id}`}
        className="field"
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
      >
        <option value="">All</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const plain = (values = []) => values.map((value) => ({ value, label: value }));

export default function Products() {
  const { company } = useCompany();
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const { data: options } = useFetch("/products/filters");
  const { data: categories } = useFetch("/categories");
  const { data, error, loading, reload } = useFetch(`/products?${params}`);

  const get = (key) => params.get(key) || "";
  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key !== "page" });
    if (key === "page") window.scrollTo(0, 0);
  };

  const activeCount = FILTER_KEYS.filter(get).length;
  const category = categories?.find((item) => item.slug === get("category"));

  return (
    <>
      <title>{`${category?.name || "Products"} | ${company.companyName}`}</title>
      <PageHeader title={category?.name || "Products"}>
        {category?.description ||
          "Add what you need to the cart, then send one enquiry for the full list."}
      </PageHeader>
      <div className="wrap flex gap-2 flex-wrap mt-6">
        {[
          ["All products", ""],
          ...(categories || []).map((c) => [c.name, c.slug]),
          ["Sets", "sets"],
        ].map(([label, k]) => (
          <button
            key={label}
            className={
              "btn " +
              ((get("sets") ? "sets" : get("category")) === k
                ? "btn-primary"
                : "btn-outline")
            }
            onClick={() =>
              setParams(
                k === "sets" ? { sets: true } : k ? { category: k } : {},
              )
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div className="wrap grid items-start gap-8 py-8 lg:grid-cols-[15rem_1fr] lg:py-12">
        <aside className="lg:sticky lg:top-28">
          <button
            type="button"
            className="btn btn-outline w-full lg:hidden"
            aria-expanded={showFilters}
            aria-controls="filters"
            onClick={() => setShowFilters(!showFilters)}
          >
            <FiFilter aria-hidden="true" />
            Filters{activeCount > 0 && ` (${activeCount})`}
          </button>
          <div
            id="filters"
            className={`gap-4 pt-5 sm:max-lg:grid-cols-2 lg:grid lg:pt-0 ${showFilters ? "grid" : "hidden"}`}
          >
            <FilterSelect
              id="category"
              label="Category"
              value={get("category")}
              onChange={setParam}
              options={(categories || []).map((item) => ({
                value: item.slug,
                label: `${item.name} (${item.count})`,
              }))}
            />
            <FilterSelect
              id="material"
              label="Material"
              value={get("material")}
              onChange={setParam}
              options={plain(options?.materials)}
            />
            <FilterSelect
              id="capacity"
              label="Capacity"
              value={get("capacity")}
              onChange={setParam}
              options={plain(options?.capacities)}
            />
            <FilterSelect
              id="packSize"
              label="Pack"
              value={get("packSize")}
              onChange={setParam}
              options={(options?.packSizes || []).map((size) => ({
                value: size,
                label: `Set of ${size}`,
              }))}
            />
            <FilterSelect
              id="capType"
              label="Cap"
              value={get("capType")}
              onChange={setParam}
              options={plain(options?.capTypes)}
            />
            <FilterSelect
              id="colour"
              label="Colour"
              value={get("colour")}
              onChange={setParam}
              options={plain(options?.colours)}
            />
            {activeCount > 0 && (
              <button
                type="button"
                className="btn btn-outline self-end"
                onClick={() =>
                  setParams(get("search") ? { search: get("search") } : {})
                }
              >
                Clear filters
              </button>
            )}
          </div>
        </aside>

        <section aria-label="Product list">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <SearchBox
              value={get("search")}
              onSearch={(value) => setParam("search", value)}
            />
            <select
              aria-label="Sort products"
              className="field sm:w-48"
              value={get("sort") || "catalogue"}
              onChange={(event) =>
                setParam(
                  "sort",
                  event.target.value === "catalogue" ? "" : event.target.value,
                )
              }
            >
              <option value="catalogue">Catalogue order</option>
              <option value="name">Name, A to Z</option>
              <option value="newest">Newest first</option>
            </select>
          </div>

          {error && <ErrorState error={error} onRetry={reload} />}
          {!data && loading && (
            <div
              role="status"
              aria-label="Loading products"
              className="grid grid-cols-2 md:grid-cols-3 gap-4"
            >
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className="animate-pulse aspect-[4/5] rounded-xl bg-studio"
                />
              ))}
            </div>
          )}
          {data && (
            <div
              className={loading ? "opacity-60 transition-opacity" : ""}
              aria-busy={loading}
            >
              <p role="status" className="mb-4 text-muted">
                {data.total} {data.total === 1 ? "product" : "products"}
              </p>
              {data.total === 0 ? (
                <EmptyState title="No products match">
                  <p className="text-muted">
                    Try a shorter search or clear the filters.
                  </p>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setParams({})}
                  >
                    Show all products
                  </button>
                </EmptyState>
              ) : (
                <ProductGrid
                  products={data.products}
                  className="lg:grid-cols-3 xl:grid-cols-4"
                />
              )}
              <Pagination
                page={data.page}
                pages={data.pages}
                onChange={(page) =>
                  setParam("page", page > 1 ? String(page) : "")
                }
              />
            </div>
          )}
        </section>
      </div>
    </>
  );
}
