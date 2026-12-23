import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import Pagination from "../components/Pagination.jsx";
import { ProductGrid } from "../components/ProductCard.jsx";
import { EmptyState, ErrorState } from "../components/States.jsx";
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

const FILTER_LABELS = {
  sets: "Sets",
  material: "Material",
  category: "Category",
  capacity: "Capacity",
  packSize: "Pack",
  capType: "Cap",
  colour: "Colour",
};

function SearchBox({ value, onSearch }) {
  const [text, setText] = useState(value);
  const latest = useRef(onSearch);
  latest.current = onSearch;
  useEffect(() => setText(value), [value]);

  useEffect(() => {
    if (text.trim() === value) return undefined;
    const timer = setTimeout(() => latest.current(text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text, value]);

  return (
    <form
      role="search"
      className="productsSearch"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(text.trim());
      }}
    >
      <Search aria-hidden="true" />
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search name, code, cap or colour"
        className="field"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </form>
  );
}

function FilterSelect({ id, label, value, options, onChange }) {
  return (
    <div className="productsFilterField">
      <label htmlFor={"filter-" + id} className="label">
        {label}
      </label>
      <select
        id={"filter-" + id}
        className="field"
        value={value}
        onChange={(event) => onChange(id, event.target.value)}
      >
        <option value="">All {label.toLowerCase()}</option>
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
  const { data, error, loading, reload } = useFetch("/products?" + params);

  const get = (key) => params.get(key) || "";
  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: key !== "page" });
    if (key === "page") window.scrollTo(0, 0);
  };

  const clearFilters = () =>
    setParams(get("search") ? { search: get("search") } : {});
  const activeCount = FILTER_KEYS.filter(get).length;
  const category = categories?.find((item) => item.slug === get("category"));
  const title = category?.name || "Products";
  const activeFilters = [
    ...FILTER_KEYS.filter(get).map((key) => ({
      key,
      label:
        key === "sets"
          ? "Product sets"
          : FILTER_LABELS[key] + ": " + get(key),
    })),
    ...(get("search")
      ? [{ key: "search", label: "Search: " + get("search") }]
      : []),
  ];

  const chooseCollection = (value) => {
    setShowFilters(false);
    setParams(value === "sets" ? { sets: true } : value ? { category: value } : {});
  };

  return (
    <>
      <title>{title + " | " + company.companyName}</title>

      <section className="productsSimpleHeader" aria-labelledby="products-page-title">
        <div className="shell">
          <p className="productsKicker">
            <span aria-hidden="true" />
            Phoenix Mouldings
          </p>
          <h1 id="products-page-title">{category?.name || "Our products"}</h1>
          <p>
            {category?.description ||
              "Browse bottles, jars and containers, then filter the range by the details that matter to you."}
          </p>
        </div>
      </section>

      <nav className="productsCollections" aria-label="Product collections">
        <div className="shell productsCollectionsInner">
          <span className="productsCollectionLabel">Browse by range</span>
          <div className="productsCollectionRail">
            {[
              ["All products", ""],
              ...(categories || []).map((item) => [item.name, item.slug, item.count]),
              ["Product sets", "sets"],
            ].map(([label, value, count]) => {
              const active =
                (get("sets") ? "sets" : get("category")) === value;
              return (
                <button
                  type="button"
                  key={label}
                  className={
                    "productsCollectionChip" + (active ? " is-active" : "")
                  }
                  onClick={() => chooseCollection(value)}
                  aria-pressed={active}
                >
                  {label}
                  {typeof count === "number" && <small>{count}</small>}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      <main className="productsPage" id="catalogue">
        <div className="shell productsLayout">
          <aside className="productsFilters">
            <button
              type="button"
              className="productsMobileFilters btn btn-outline"
              aria-expanded={showFilters}
              aria-controls="product-filters"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal aria-hidden="true" size={18} />
              Refine products{activeCount > 0 && " (" + activeCount + ")"}
            </button>
            <div
              id="product-filters"
              className={
                "productsFilterPanel" + (showFilters ? " is-open" : "")
              }
            >
              <div className="productsFilterHeading">
                <div>
                  <p className="productsKicker">
                    <span aria-hidden="true" />
                    Refine your range
                  </p>
                  <h2>Filter products</h2>
                </div>
                {activeCount > 0 && (
                  <button
                    type="button"
                    className="productsClearButton"
                    onClick={clearFilters}
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="productsFilterFields">
                <FilterSelect
                  id="category"
                  label="Category"
                  value={get("category")}
                  onChange={setParam}
                  options={(categories || []).map((item) => ({
                    value: item.slug,
                    label: item.name + " (" + item.count + ")",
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
                  label="Pack size"
                  value={get("packSize")}
                  onChange={setParam}
                  options={(options?.packSizes || []).map((size) => ({
                    value: size,
                    label: "Set of " + size,
                  }))}
                />
                <FilterSelect
                  id="capType"
                  label="Cap or lid"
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
              </div>
            </div>
          </aside>

          <section className="productsResults" aria-labelledby="product-results-title">
            <div className="productsResultsIntro">
              <div>
                <p className="productsKicker">
                  <span aria-hidden="true" />
                  {category ? category.name : "All products"}
                </p>
                <h2 id="product-results-title">Find the right fit.</h2>
              </div>
              {data && (
                <p className="productsResultCount" role="status">
                  <strong>{data.total}</strong>{" "}
                  {data.total === 1 ? "product" : "products"} to explore
                </p>
              )}
            </div>

            <div className="productsToolbar">
              <SearchBox
                value={get("search")}
                onSearch={(value) => setParam("search", value)}
              />
              <select
                aria-label="Sort products"
                className="field productsSort"
                value={get("sort") || "catalogue"}
                onChange={(event) =>
                  setParam(
                    "sort",
                    event.target.value === "catalogue"
                      ? ""
                      : event.target.value,
                  )
                }
              >
                <option value="catalogue">Catalogue order</option>
                <option value="name">Name, A to Z</option>
                <option value="newest">Newest first</option>
              </select>
            </div>

            {activeFilters.length > 0 && (
              <div className="productsActiveFilters" aria-label="Active filters">
                {activeFilters.map((filter) => (
                  <button
                    type="button"
                    key={filter.key}
                    className="productsActiveFilter"
                    onClick={() => setParam(filter.key, "")}
                    aria-label={"Remove " + filter.label}
                  >
                    {filter.label}
                    <X aria-hidden="true" size={14} />
                  </button>
                ))}
                <button
                  type="button"
                  className="productsResetInline"
                  onClick={clearFilters}
                >
                  Reset
                </button>
              </div>
            )}

            {error && <ErrorState error={error} onRetry={reload} />}
            {!data && loading && (
              <div
                role="status"
                aria-label="Loading products"
                className="productsLoadingGrid"
              >
                {Array.from({ length: 8 }, (_, index) => (
                  <div key={index} className="productsLoadingCard" />
                ))}
              </div>
            )}
            {data && (
              <div
                className={loading ? "productsGridWrap is-loading" : "productsGridWrap"}
                aria-busy={loading}
              >
                {data.total === 0 ? (
                  <EmptyState title="No products match">
                    <p className="text-muted">
                      Try a shorter search or clear the filters to explore the
                      full Phoenix catalogue.
                    </p>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setParams({})}
                    >
                      Show all products <ArrowRight aria-hidden="true" />
                    </button>
                  </EmptyState>
                ) : (
                  <ProductGrid
                    products={data.products}
                    variant="catalogue"
                    className="productsGrid"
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
      </main>
    </>
  );
}
