import { NavLink, Outlet } from "react-router-dom";
import {
  FiBox,
  FiExternalLink,
  FiGrid,
  FiInbox,
  FiLogOut,
  FiSettings,
  FiTag,
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext.jsx";

const LINKS = [
  ["/admin/media", "Website media", FiGrid],
  ["/admin", "Dashboard", FiGrid],
  ["/admin/products", "Products", FiBox],
  ["/admin/categories", "Categories", FiTag],
  ["/admin/enquiries", "Enquiries", FiInbox],
  ["/admin/settings", "Company details", FiSettings],
];

const itemClass =
  "flex min-h-11 items-center gap-3 rounded-md px-3 font-medium whitespace-nowrap";

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center gap-3 px-5 pt-4 lg:pt-6">
          <img
            src="/favicon.png"
            alt=""
            width="300"
            height="224"
            className="h-10 w-auto"
          />
          <p className="leading-tight font-bold">Phoenix Admin</p>
        </div>
        <nav
          aria-label="Admin"
          className="flex gap-1 overflow-x-auto p-3 lg:mt-4 lg:grid lg:overflow-visible"
        >
          {LINKS.map(([to, label, Icon]) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/admin"}
              className={({ isActive }) =>
                `${itemClass} ${isActive ? "bg-tag text-ink" : "text-white/85 hover:bg-white/10"}`
              }
            >
              <Icon aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-wrap gap-1 border-t border-white/15 p-3 lg:mt-auto lg:grid">
          <p
            className="hidden truncate px-3 py-1 text-sm text-white/70 lg:block"
            title={admin.email}
          >
            {admin.email}
          </p>
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className={`${itemClass} text-white/85 hover:bg-white/10`}
          >
            <FiExternalLink aria-hidden="true" />
            View website
          </a>
          <button
            type="button"
            onClick={logout}
            className={`${itemClass} text-white/85 hover:bg-white/10`}
          >
            <FiLogOut aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-8">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
