import { useState } from "react";
import { Trash2, Maximize } from "lucide-react";
import toast from "react-hot-toast";
import { useCart, lineKey } from "../context/CartContext";
import { useCompany } from "../context/CompanyContext";
import { useFetch } from "../lib/useFetch";
import { api, imageUrl } from "../lib/api";
import { whatsappLink } from "../lib/whatsapp";
import { useSite } from "./Layout";
import ProductImage from "./ProductImage";
import Quantity from "./QuantityInput";
import WhatsApp, { toEnquiryItems } from "./WhatsAppButton";
import { Loading, ErrorState } from "./States";
import { AnimatePresence, motion } from "framer-motion";
export function Add({ p, n = 1, quote = false }) {
  const { addItem } = useCart(),
    { set } = useSite();
  return (
    <button
      className={"btn " + (quote ? "btn-outline" : "btn-primary")}
      onClick={(e) => {
        const img = e.currentTarget.closest("article")?.querySelector("img"),
          cart = document.querySelector(".basket");
        if (
          img &&
          cart &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          const a = img.getBoundingClientRect(),
            b = cart.getBoundingClientRect(),
            fly = img.cloneNode();
          fly.style.cssText =
            "position:fixed;z-index:999;width:48px;height:64px;object-fit:contain;pointer-events:none;left:" +
            a.left +
            "px;top:" +
            a.top +
            "px";
          document.body.append(fly);
          fly.animate(
            [
              { transform: "translate(0)" },
              {
                transform:
                  "translate(" +
                  (b.left - a.left) +
                  "px," +
                  (b.top - a.top) +
                  "px) scale(.2)",
              },
            ],
            500,
          ).onfinish = () => fly.remove();
        }
        addItem(p, n);
        if (quote || e.currentTarget.closest("dialog")) set("cart");
        else toast.success(p.name + " added to cart");
      }}
    >
      {quote ? "Request a quote" : "Add to Cart"}
    </button>
  );
}
export function Detail({ slug }) {
  const { data, error, reload } = useFetch("/products/" + slug),
    [i, select] = useState(0),
    [n, num] = useState(1),
    [colour, choose] = useState(""),
    [variant, v] = useState(""),
    [zoom, z] = useState(false),
    { set } = useSite();
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading />;
  const p = { ...data.product, colour, variant };
  const models = p.specifications
    .find((x) => x.label === "Available models")
    ?.value.split(",")
    .map((x) => x.trim());
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <button
          aria-label="Zoom photo"
          className={zoom ? "zoom" : "relative w-full bg-studio rounded-2xl"}
          onClick={() => z(!zoom)}
        >
          <ProductImage
            id={p.images[i]}
            alt={p.name}
            className={zoom ? "mx-auto max-h-[95vh]" : "w-full h-72 md:h-96"}
          />
          <Maximize className="absolute left-4 bottom-4" />
        </button>
        <div className="mt-3 flex gap-2 flex-wrap">
          {p.images.map((id, j) => (
            <button
              aria-label={"Photo " + (j + 1)}
              key={id}
              onClick={() => select(j)}
              className={j === i ? "ring-2 ring-flame" : ""}
            >
              <ProductImage id={id} alt="" className="size-14" />
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <p className="eyebrow">{p.code || p.category.name}</p>
        <h2 className="text-3xl">{p.name}</h2>
        <p>
          {[
            p.capacity,
            p.material,
            p.capType,
            p.packSize && "Set of " + p.packSize,
          ]
            .filter(Boolean)
            .join(" • ")}
        </p>
        {p.description}
        {p.features.map((x) => (
          <p key={x}>{x}</p>
        ))}
        {p.specifications.map((x) => (
          <p key={x.label}>
            {x.label} · {x.value}
          </p>
        ))}
        {models && (
          <select
            className="field"
            aria-label="Model"
            value={variant}
            onChange={(e) => v(e.target.value)}
          >
            <option value="">Any model</option>
            {models.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        )}
        {!!p.colours.length && (
          <select
            aria-label="Colour"
            className="field"
            value={colour}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Any colour</option>
            {p.colours.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        )}
        <Quantity value={n} onChange={num} />
        <div className="flex gap-2 flex-wrap">
          <Add p={p} n={n} />
          <Add p={p} n={n} quote />
          <WhatsApp items={[{ product: p, quantity: n }]}>
            WhatsApp enquiry
          </WhatsApp>
        </div>
        {data.related.length > 0 && (
          <div>
            Related products
            <div className="flex gap-2 mt-2">
              {data.related.map((x) => (
                <button title={x.name} key={x.slug} onClick={() => set(x.slug)}>
                  <ProductImage
                    id={x.images[0]}
                    alt={x.name}
                    className="size-16"
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
export function Cart({ close }) {
  const { items, setQuantity, removeItem, clearCart } = useCart(),
    { company: c } = useCompany(),
    [busy, b] = useState(false),
    [sent, save] = useState(null),
    [error, err] = useState("");
  async function submit(e) {
    e.preventDefault();
    const user = Object.fromEntries(new FormData(e.currentTarget));
    b(true);
    err("");
    try {
      await api.post("/enquiries", {
        ...user,
        type: "quotation",
        items: toEnquiryItems(items),
      });
      save(whatsappLink(c.whatsapp, c.companyName, items, user));
      clearCart();
    } catch (x) {
      err(x.message);
    } finally {
      b(false);
    }
  }
  return (
    <>
      <h2 className="text-3xl mb-7">Enquiry cart</h2>
      {sent ? (
        <div role="status" className="animate-rise">
          Enquiry received.{" "}
          {c.whatsapp && (
            <a
              className="btn btn-whatsapp mt-5"
              href={sent}
              target="_blank"
              rel="noreferrer"
            >
              Review in WhatsApp
            </a>
          )}
        </div>
      ) : !items.length ? (
        <button className="btn btn-outline" onClick={close}>
          Your cart is empty · Continue browsing
        </button>
      ) : (
        <>
          <AnimatePresence>
            {items.map(({ product: p, quantity: q }) => (
              <motion.div
                exit={{ opacity: 0, x: 40 }}
                className="flex gap-3 py-4 border-b border-line items-center"
                key={lineKey(p)}
              >
                <ProductImage id={p.images[0]} alt="" className="w-14 h-24" />
                <div className="grow">
                  <b>{p.name}</b>
                  <p className="text-sm mb-2">
                    {[
                      p.capacity,
                      p.variant,
                      p.colour,
                      p.packSize && "Set of " + p.packSize,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <Quantity
                    value={q}
                    onChange={(v) => setQuantity(lineKey(p), v)}
                  />
                </div>
                <button
                  aria-label="Remove"
                  onClick={() => removeItem(lineKey(p))}
                >
                  <Trash2 size={19} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          <form onSubmit={submit} className="grid gap-4 mt-6">
            {[
              ["name", "Full name"],
              ["phone", "Mobile number"],
              ["city", "City"],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  className="field"
                  required
                  name={key}
                  maxLength={key === "phone" ? 20 : 80}
                  type={key === "phone" ? "tel" : "text"}
                />
              </label>
            ))}
            {error && <p role="alert">{error}</p>}
            <button disabled={busy} className="btn btn-primary">
              {busy ? "Saving…" : "Submit enquiry"}
            </button>
            {c.whatsapp && (
              <small>
                After submitting, you can review the message in WhatsApp before
                sending.
              </small>
            )}
          </form>
        </>
      )}
    </>
  );
}
