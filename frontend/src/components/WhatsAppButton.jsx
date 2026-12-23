import { FaWhatsapp } from "react-icons/fa";
import { useCompany } from "../context/CompanyContext.jsx";
import { api } from "../lib/api.js";
import { whatsappLink } from "../lib/whatsapp.js";

export const toEnquiryItems = (items) =>
  items.map(({ product, quantity }) => ({
    product: product._id,
    variant: product.variant,
    colour: product.colour,
    quantity,
  }));

export default function WhatsAppButton({
  items = [],
  className = "",
  children,
}) {
  const { company } = useCompany();
  if (!company.whatsapp) return null;

  // Keeps a record for the admin. WhatsApp opens whether or not it succeeds.
  const logEnquiry = () => {
    if (!items.length) return;
    api
      .post(
        "/enquiries",
        { type: "whatsapp", items: toEnquiryItems(items) },
        { keepalive: true },
      )
      .catch(() => {});
  };

  return (
    <a
      href={whatsappLink(company.whatsapp, company.companyName, items)}
      target="_blank"
      rel="noreferrer"
      className={`btn btn-whatsapp ${className}`}
      onClick={logEnquiry}
    >
      <FaWhatsapp aria-hidden="true" className="size-5" />
      {children}
    </a>
  );
}
