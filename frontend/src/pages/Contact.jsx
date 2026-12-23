import { useSite } from "../components/Layout";
import { useSearchParams } from "react-router-dom";
import { ArrowUpRight, Download, Mail, MapPin, Phone } from "lucide-react";
import EnquiryForm from "../components/EnquiryForm.jsx";
import WhatsAppButton from "../components/WhatsAppButton.jsx";
import { useCompany } from "../context/CompanyContext.jsx";

const TYPES = [
  ["contact", "General enquiry"],
  ["quotation", "Request quotation"],
];

const phoneLink = (phone) => `tel:${phone.replace(/[^\d+]/g, "")}`;
const googleMapsLink = (address) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
const googleMapsEmbed = (address) =>
  `https://www.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`;

function ContactInfo({ icon: Icon, label, value, href, external = false }) {
  const content = (
    <>
      <span className="contactInfoIcon">
        <Icon aria-hidden="true" />
      </span>
      <span className="contactInfoText">
        <span>{label}</span>
        <strong>{value}</strong>
      </span>
      {href && <ArrowUpRight className="contactInfoArrow" aria-hidden="true" />}
    </>
  );

  return href ? (
    <a
      className="contactInfoCard"
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
    >
      {content}
    </a>
  ) : (
    <div className="contactInfoCard">{content}</div>
  );
}

export default function Contact() {
  const { company } = useCompany();
  const { catalogue } = useSite();
  const [params, setParams] = useSearchParams();
  const type = params.get("type") === "quotation" ? "quotation" : "contact";
  const mapLink = company.mapUrl || (company.address && googleMapsLink(company.address));

  return (
    <>
      <title>{`Contact Us | ${company.companyName}`}</title>
      <section className="contactHero">
        <div className="wrap contactHeroInner">
          <div className="contactHeroCopy">
            <h1>Packaging questions, answered clearly.</h1>
            <p>
              Tell us what you are planning, and we&apos;ll help with the right
              product, quantity and next steps for your business.
            </p>
          </div>
          <ul className="contactHeroTopics" aria-label="We can help with">
            <li>Bulk order guidance</li>
            <li>Custom moulding enquiries</li>
            <li>Product and delivery details</li>
          </ul>
        </div>
      </section>
      <main className="contactPage">
        <div className="wrap contactLayout">
          <section className="contactIntro" aria-labelledby="contact-details">
            <p className="contactKicker">Talk to Phoenix</p>
            <h2 id="contact-details">Let&apos;s find the right packaging.</h2>
            <p className="contactLead">
              Share the product, quantity and delivery city you have in mind.
              We&apos;ll help you take the next step.
            </p>
            <address className="contactInfoGrid not-italic">
              {company.phones.length > 0 &&
                company.phones.map((phone) => (
                  <ContactInfo
                    key={phone}
                    icon={Phone}
                    label="Call us"
                    value={phone}
                    href={phoneLink(phone)}
                  />
                ))}
              {company.email && (
                <ContactInfo
                  icon={Mail}
                  label="Email us"
                  value={company.email}
                  href={`mailto:${company.email}`}
                />
              )}
              {company.address && (
                <ContactInfo
                  icon={MapPin}
                  label={mapLink ? "Find us" : "Our address"}
                  value={company.address}
                  href={mapLink}
                  external={Boolean(mapLink)}
                />
              )}
            </address>
            <div className="contactQuickActions">
              <WhatsAppButton className="contactWhatsapp">
                Chat on WhatsApp
              </WhatsAppButton>
              {catalogue && (
                <a className="contactCatalogue" href={catalogue} download>
                  <Download aria-hidden="true" />
                  Download catalogue
                </a>
              )}
            </div>
          </section>

          <section aria-label="Enquiry form" className="contactFormCard">
            <div className="contactFormHeading">
              <p className="contactKicker">Send an enquiry</p>
              <h2>
                {type === "quotation" ? "Request pricing." : "How can we help?"}
              </h2>
              <p>Choose the enquiry type, then share a few details with us.</p>
            </div>
            <fieldset className="contactTypePicker">
              <legend className="label">What do you need?</legend>
              <div className="contactTypeOptions">
                {TYPES.map(([value, label]) => (
                  <label
                    key={value}
                    className={`contactTypeOption ${type === value ? "isSelected" : ""}`}
                  >
                    <input
                      type="radio"
                      name="enquiry-type"
                      className="sr-only"
                      checked={type === value}
                      onChange={() =>
                        setParams(value === "quotation" ? { type: value } : {}, {
                          replace: true,
                        })
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <EnquiryForm type={type} />
          </section>
        </div>
        {company.address && (
          <section className="wrap contactMap" aria-labelledby="contact-map-title">
            <div className="contactMapHeader">
              <div>
                <p className="contactKicker">Visit Phoenix</p>
                <h2 id="contact-map-title">Find us on the map.</h2>
                <p>{company.address}</p>
              </div>
              {mapLink && (
                <a
                  className="contactMapLink"
                  href={mapLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in Google Maps <ArrowUpRight aria-hidden="true" />
                </a>
              )}
            </div>
            <div className="contactMapFrame">
              <iframe
                title={`Map of ${company.companyName}`}
                src={googleMapsEmbed(company.address)}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="contactMapMarker" aria-hidden="true">
                <span />
                <MapPin fill="currentColor" />
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
