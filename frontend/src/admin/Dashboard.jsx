import { Link } from "react-router-dom";
import { ErrorState, Loading } from "../components/States.jsx";
import { useFetch } from "../lib/useFetch.js";
import { TYPE_LABELS, formatDate } from "./enquiryLabels.js";

const Stat = ({ to, label, value, note }) => (
  <Link to={to} className="block border border-line p-5 hover:border-ink">
    <p className="text-muted">{label}</p>
    <p className="mt-1 text-4xl font-bold">{value}</p>
    <p className="mt-1 text-sm text-muted">{note}</p>
  </Link>
);

export default function Dashboard() {
  const { data, error, reload } = useFetch("/admin/dashboard");
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <h1 className="text-3xl">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <Stat
          to="/admin/enquiries?status=new"
          label="New enquiries"
          value={data.newEnquiries}
          note={`${data.enquiries} in total`}
        />
        <Stat
          to="/admin/products"
          label="Products"
          value={data.products}
          note={`${data.hidden} hidden, ${data.withoutImages} without photos`}
        />
        <Stat
          to="/admin/categories"
          label="Categories"
          value={data.categories}
          note="Shown on the website when they have products"
        />
      </div>

      <div className="mt-10 mb-3 flex items-end justify-between">
        <h2 className="text-xl">Recent enquiries</h2>
        <Link to="/admin/enquiries" className="link">
          See all
        </Link>
      </div>
      {data.recent.length === 0 ? (
        <p className="border border-line p-6 text-muted">
          Enquiries from the website will appear here.
        </p>
      ) : (
        <ul className="border-t border-line">
          {data.recent.map((enquiry) => (
            <li
              key={enquiry._id}
              className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-line py-3"
            >
              <span>
                <span className="font-semibold">
                  {enquiry.name || "WhatsApp visitor"}
                </span>
                <span className="text-muted">
                  , {TYPE_LABELS[enquiry.type].toLowerCase()}
                </span>
              </span>
              <span className="text-muted">
                {formatDate(enquiry.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
