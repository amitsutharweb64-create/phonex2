import { useState } from "react";
import { Link } from "react-router-dom";
import { FiCheckCircle, FiTrash2 } from "react-icons/fi";
import EnquiryForm from "../components/EnquiryForm.jsx";
import PageHeader from "../components/PageHeader.jsx";
import ProductImage from "../components/ProductImage.jsx";
import QuantityInput from "../components/QuantityInput.jsx";
import { EmptyState } from "../components/States.jsx";
import WhatsAppButton, {
  toEnquiryItems,
} from "../components/WhatsAppButton.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useCompany } from "../context/CompanyContext.jsx";

function CartItem({ item }) {
  const { setQuantity, removeItem } = useCart();
  const { product, quantity } = item;
  const details = [
    product.code,
    product.capacity,
    product.packSize && `Set of ${product.packSize}`,
  ].filter(Boolean);
  return (
    <li className="flex gap-4 border-b border-line py-5">
      <Link
        to={`/products/${product.slug}`}
        tabIndex={-1}
        aria-hidden="true"
        className="shrink-0"
      >
        <ProductImage
          id={product.images[0]}
          alt=""
          className="h-32 w-24 bg-studio p-1"
        />
      </Link>
      <div className="flex flex-1 flex-col items-start">
        <Link
          to={`/products/${product.slug}`}
          className="text-lg leading-snug font-bold hover:text-flame"
        >
          {product.name}
        </Link>
        <p className="text-muted">{details.join(", ")}</p>
        <div className="mt-auto flex w-full flex-wrap items-center gap-x-4 gap-y-2 pt-3">
          <QuantityInput
            value={quantity}
            label={`Quantity of ${product.name}`}
            onChange={(value) => setQuantity(product._id, value)}
          />
          <button
            type="button"
            className="flex min-h-11 items-center gap-2 text-muted hover:text-red-700"
            onClick={() => removeItem(product._id)}
          >
            <FiTrash2 aria-hidden="true" />
            Remove<span className="sr-only"> {product.name}</span>
          </button>
        </div>
      </div>
    </li>
  );
}

export default function Cart() {
  const { items, clearCart } = useCart();
  const { company } = useCompany();
  const [sent, setSent] = useState(false);
  const title = <title>{`Cart | ${company.companyName}`}</title>;

  if (!items.length) {
    return (
      <>
        {title}
        <EmptyState
          title={sent ? "Quotation request sent" : "Your cart is empty"}
        >
          {sent && (
            <FiCheckCircle
              aria-hidden="true"
              className="order-first size-12 text-whatsapp"
            />
          )}
          <p role="status" className="text-muted">
            {sent
              ? "Thank you. We have your list and will contact you with a quotation."
              : "Add products to send one enquiry for all of them."}
          </p>
          <Link to="/products" className="btn btn-primary">
            Browse products
          </Link>
        </EmptyState>
      </>
    );
  }

  return (
    <>
      {title}
      <PageHeader title="Your cart">
        {items.length} {items.length === 1 ? "product" : "products"} ready for
        quotation
      </PageHeader>
      <div className="wrap grid items-start gap-12 py-10 lg:grid-cols-[1.2fr_1fr]">
        <section aria-label="Cart items">
          <ul className="border-t border-line">
            {items.map((item) => (
              <CartItem key={item.product._id} item={item} />
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link to="/products" className="btn btn-outline">
              Add more products
            </Link>
            <button
              type="button"
              className="btn text-muted hover:text-red-700"
              onClick={clearCart}
            >
              Clear cart
            </button>
          </div>
        </section>

        <section
          aria-label="Send enquiry"
          className="border border-line p-5 sm:p-7"
        >
          {company.whatsapp && (
            <div className="mb-7 border-b border-line pb-7">
              <h2 className="text-xl">Send on WhatsApp</h2>
              <p className="mt-1 mb-4 text-muted">
                Opens a chat with your full list already written.
              </p>
              <WhatsAppButton items={items} className="w-full">
                Send cart on WhatsApp
              </WhatsAppButton>
            </div>
          )}
          <h2 className="text-xl">Request a quotation</h2>
          <p className="mt-1 mb-5 text-muted">
            Leave your details and we will contact you.
          </p>
          <EnquiryForm
            type="quotation"
            items={toEnquiryItems(items)}
            onSuccess={() => {
              setSent(true);
              clearCart();
              window.scrollTo(0, 0);
            }}
          />
        </section>
      </div>
    </>
  );
}
