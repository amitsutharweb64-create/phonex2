import { useState } from "react";
import { Link } from "react-router-dom";
import { FiPlus } from "react-icons/fi";
import Pagination from "../components/Pagination.jsx";
import ProductImage from "../components/ProductImage.jsx";
import { ErrorState, Loading, Notice } from "../components/States.jsx";
import { api } from "../lib/api.js";
import { useFetch } from "../lib/useFetch.js";

export default function ProductsAdmin() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const { data, error, loading, reload } = useFetch(
    `/admin/products?limit=20&page=${page}&search=${encodeURIComponent(search)}`,
  );

  const remove = async (product) => {
    if (
      !window.confirm(
        `Delete ${product.name} and its photos? This cannot be undone.`,
      )
    )
      return;
    setMessage("");
    try {
      await api.delete(`/admin/products/${product._id}`);
      if (data.products.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Products</h1>
        <Link to="/admin/products/new" className="btn btn-primary">
          <FiPlus aria-hidden="true" />
          Add product
        </Link>
      </div>
      <input
        type="search"
        aria-label="Search products"
        placeholder="Search by name or code"
        className="field mt-6 mb-4 max-w-md"
        value={search}
        onChange={(event) => {
          setSearch(event.target.value);
          setPage(1);
        }}
      />
      {message && <Notice>{message}</Notice>}
      {error && <ErrorState error={error} onRetry={reload} />}
      {!data && loading && <Loading />}
      {data && (
        <>
          <p className="mb-3 text-muted">{data.total} products</p>
          <ul className="border-t border-line">
            {data.products.map((product) => (
              <li
                key={product._id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3"
              >
                <ProductImage
                  id={product.images[0]}
                  alt=""
                  loading="lazy"
                  className="size-16 shrink-0 overflow-hidden bg-studio text-[0px]"
                />
                <div className="min-w-40 flex-1">
                  <Link
                    to={`/admin/products/${product._id}`}
                    className="font-semibold hover:text-flame"
                  >
                    {product.name}
                  </Link>
                  <p className="text-sm text-muted">
                    {[product.code, product.capacity, product.category?.name]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>
                {product.isFeatured && (
                  <span className="bg-tag px-2 py-0.5 text-sm font-semibold">
                    Featured
                  </span>
                )}
                {!product.isActive && (
                  <span className="bg-ink px-2 py-0.5 text-sm font-semibold text-white">
                    Hidden
                  </span>
                )}
                <div className="flex gap-2">
                  <Link
                    to={`/admin/products/${product._id}`}
                    className="btn btn-outline px-4"
                  >
                    Edit<span className="sr-only"> {product.name}</span>
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger px-4"
                    onClick={() => remove(product)}
                  >
                    Delete<span className="sr-only"> {product.name}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </>
  );
}
