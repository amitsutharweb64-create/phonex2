import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { FiMenu, FiShoppingCart, FiX } from "react-icons/fi";
import { useCart } from "../context/CartContext.jsx";
import { useCompany } from "../context/CompanyContext.jsx";

export const NAV_LINKS = [
  ["/", "Home"],
  ["/about", "About Us"],
  ["/products", "Products"],
  ["/catalogue", "Catalogue"],
  ["/contact", "Contact Us"],
];

const linkClass = ({ isActive }) =>
  `block border-b-2 py-2 font-medium transition-colors hover:text-flame ${
    isActive ? "border-flame text-ink" : "border-transparent text-muted"
  }`;

export default function Header() {
  const [open, setOpen] = useState(false);
  const { items } = useCart();
  const { company } = useCompany();
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  const links = NAV_LINKS.map(([to, label]) => (
    <li key={to}>
      <NavLink to={to} end={to === "/"} className={linkClass}>
        {label}
      </NavLink>
    </li>
  ));

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-white">
      <div className="wrap flex h-20 items-center justify-between gap-6">
        <Link to="/" className="shrink-0">
          <img
            src="/logo.png"
            alt={company.companyName}
            width="440"
            height="409"
            className="h-16 w-auto"
          />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex gap-8">{links}</ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/cart" className="btn btn-outline relative px-4">
            <FiShoppingCart aria-hidden="true" className="size-5" />
            <span>Cart</span>
            {items.length > 0 && (
              <span className="min-w-6 rounded-full bg-flame px-1.5 text-sm leading-6 text-white tabular-nums">
                {items.length}
                <span className="sr-only"> products</span>
              </span>
            )}
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-md lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <FiX className="size-6" /> : <FiMenu className="size-6" />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="wrap border-t border-line py-3 lg:hidden"
        >
          <ul className="grid justify-items-start gap-1 text-lg">{links}</ul>
        </nav>
      )}
    </header>
  );
}
