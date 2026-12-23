import { useState, useEffect, useRef, createContext, useContext } from "react";
import {
  Outlet,
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowUpRight,
  ShoppingCart,
  Menu,
  X,
  ChevronDown,
  ArrowUp,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Toaster } from "react-hot-toast";
import { motion, useScroll } from "framer-motion";
import { useCompany } from "../context/CompanyContext";
import { useCart } from "../context/CartContext";
import { useFetch } from "../lib/useFetch";
import { imageUrl } from "../lib/api";
import { whatsappLink } from "../lib/whatsapp";
import { Cart, Detail } from "./Shop";
const Context = createContext();
export const useSite = () => useContext(Context);
export function Panel({ close, children, side = false, label }) {
  const ref = useRef();
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      aria-label={label}
      data-lenis-prevent
      className={side ? "side" : ""}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="p-5 sm:p-9">
        <button className="round close" aria-label="Close" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
export default function Layout() {
  const { pathname, search } = useLocation(),
    navigate = useNavigate(),
    { company: c } = useCompany(),
    { items } = useCart(),
    { data: cats } = useFetch("/categories"),
    { data: media = [] } = useFetch("/media");
  const [panel, set] = useState(null),
    [scroll, s] = useState(false),
    { scrollYProgress } = useScroll();
  const files = (k) => media?.filter((x) => x.kind === k) || [],
    asset = (k) => (files(k)[0] ? imageUrl(files(k)[0].file) : null);
  const logo = asset("logo") || "/logo.svg",
    catalogue = asset("catalogue") || "/catalogue.pdf";
  useEffect(() => {
    const fn = () => s(scrollY > 30);
    fn();
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
    set(
      pathname === "/cart"
        ? "cart"
        : pathname.startsWith("/products/")
          ? pathname.split("/")[2]
          : null,
    );
    document.querySelector("meta[name=description]").content =
      {
        "/": "Browse Phoenix Mouldings bottles, jars and containers for bulk orders.",
        "/products": "Browse packaging by capacity, colour, material and cap.",
        "/about": "Meet Phoenix Mouldings in Katedan, Hyderabad.",
        "/contact": "Request wholesale pricing and delivery details.",
      }[pathname] || c.companyName;
  }, [pathname]);
  useEffect(() => {
    document.querySelector("link[rel=icon]").href =
      asset("logo") || "/favicon.png";
  }, [media]);
  const close = () => {
    set(null);
    if (pathname === "/cart" || pathname.startsWith("/products/"))
      navigate("/products", { replace: true });
  };
  useEffect(() => {
    if (panel === "drop") {
      const fn = (e) => {
        if (e.key === "Escape") set(null);
      };
      window.addEventListener("keydown", fn);
      return () => window.removeEventListener("keydown", fn);
    }
  }, [panel]);
  const links = [
    ["/", "Home"],
    ["/products", "Products"],
    ["/about", "About Us"],
    ["/contact", "Contact Us"],
  ];
  const nav = links.map(([to, name]) => (
    <div className="navitem" key={name}>
      <NavLink end={to === "/"} to={to} onClick={() => set(null)}>
        {name}
      </NavLink>
      {to === "/products" && (
        <>
          <button
            aria-label="Product categories"
            aria-expanded={panel === "drop"}
            onClick={() => set(panel === "drop" ? null : "drop")}
          >
            <ChevronDown size={16} />
          </button>
          <div className={"drop " + (panel === "drop" ? "show" : "")}>
            {cats?.map((a) => (
              <Link
                key={a.slug}
                onClick={() => set(null)}
                to={"/products?category=" + a.slug}
              >
                {a.cover && <img src={imageUrl(a.cover)} alt="" />}
                {a.name}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  ));
  const count = items.reduce((n, i) => n + i.quantity, 0);
  return (
    <Context.Provider value={{ set, files, catalogue, cats }}>
      <Toaster containerStyle={{ zIndex: 10000 }} />
      <motion.div style={{ scaleX: scrollYProgress }} className="progress" />
      <header className={scroll ? "barRoot scrolled" : "barRoot"}>
        <div className="shell bar">
          <Link to="/" className="brand">
            <img src={logo} alt={c.companyName} />
          </Link>
          <nav>{nav}</nav>
          <div className="actions">
            <button
              className="basket"
              aria-label="Open cart"
              onClick={() => set("cart")}
            >
              <ShoppingCart />
              <b key={count}>{count}</b>
            </button>
            <Link className="btn btn-primary" to="/contact?type=quotation">
              Get a Quote <ArrowUpRight size={18} />
            </Link>
            <button
              className="mob"
              aria-label="Menu"
              onClick={() => set("menu")}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <main key={pathname} onClick={() => panel === "drop" && set(null)}>
        <Outlet />
      </main>
      <footer className="siteFooter">
        <div className="shell siteFooterInner flex flex-wrap justify-between gap-9 py-14">
          <div>
            <Link className="footerBrand" to="/" aria-label={`${c.companyName} home`}>
              <img className="w-52" src={logo} alt={c.companyName} />
            </Link>
            <p className="mt-5">{c.tagline}</p>
          </div>
          <div className="siteFooterLinks grid gap-2">
            {links.map(([to, l]) => (
              <Link className="footerLink" key={l} to={to}>
                {l}
              </Link>
            ))}
          </div>
          <div className="siteFooterContact grid gap-2 break-all">
            <a className="footerContactLink" href={"mailto:" + c.email}>
              {c.email}
            </a>
            {c.phones[0] && (
              <a className="footerContactLink" href={"tel:" + c.phones[0]}>
                {c.phones[0]}
              </a>
            )}
            <a className="link footerCatalogueLink" download href={catalogue}>
              Download catalogue ↓
            </a>
          </div>
        </div>
      </footer>
      <aside className="floaters">
        {scroll && (
          <button
            className="round bg-white"
            aria-label="Back to top"
            onClick={() => window.scrollTo(0, 0)}
          >
            <ArrowUp />
          </button>
        )}
        {c.whatsapp && (
          <a
            aria-label="WhatsApp"
            className="round wa"
            target="_blank"
            rel="noreferrer"
            href={whatsappLink(c.whatsapp, c.companyName)}
          >
            <FaWhatsapp size={27} />
          </a>
        )}
      </aside>
      {panel && panel !== "drop" && (
        <Panel
          key={panel}
          label={panel}
          close={close}
          side={["menu", "cart"].includes(panel)}
        >
          {panel === "menu" ? (
            <div
              className="mobileNav"
              onClick={(e) => {
                if (e.target.closest("a")) set(null);
              }}
            >
              {nav}
              <Link
                onClick={close}
                className="btn btn-primary"
                to="/contact?type=quotation"
              >
                Get a Quote
              </Link>
            </div>
          ) : panel === "cart" ? (
            <Cart close={close} />
          ) : (
            <Detail slug={panel} />
          )}
        </Panel>
      )}
    </Context.Provider>
  );
}
