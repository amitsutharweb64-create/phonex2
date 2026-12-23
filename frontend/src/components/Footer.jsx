import { Link } from "react-router-dom";
import { useCompany } from "../context/CompanyContext.jsx";
import { NAV_LINKS } from "./Header.jsx";

const telLink = (phone) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export default function Footer() {
  const { company } = useCompany();
  return (
    <footer className="no-print bg-ink text-white/80">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_2fr]">
        <div className="max-w-sm">
          <div className="flex items-center gap-3">
            <img
              src="/logo-mark.png"
              alt=""
              width="300"
              height="224"
              className="h-12 w-auto"
            />
            <p className="text-xl font-bold text-white">
              {company.companyName}
            </p>
          </div>
          <p className="mt-4">{company.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid gap-2.5">
            {NAV_LINKS.map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="hover:text-tag">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="grid content-start gap-2.5 not-italic">
          {company.address && <p>{company.address}</p>}
          {company.phones.map((phone) => (
            <a
              key={phone}
              href={telLink(phone)}
              className="justify-self-start hover:text-tag"
            >
              {phone}
            </a>
          ))}
          {company.email && (
            <a
              href={`mailto:${company.email}`}
              className="justify-self-start break-all hover:text-tag"
            >
              {company.email}
            </a>
          )}
          {company.socialUrl && (
            <a
              href={company.socialUrl}
              target="_blank"
              rel="noreferrer"
              className="justify-self-start hover:text-tag"
            >
              Follow us online
            </a>
          )}
        </address>
      </div>
      <div className="border-t border-white/15">
        <p className="wrap py-5 text-sm">
          © {new Date().getFullYear()} {company.companyName}
        </p>
      </div>
    </footer>
  );
}
