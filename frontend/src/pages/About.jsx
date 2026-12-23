import { useSite } from "../components/Layout";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader.jsx";
import ProductImage from "../components/ProductImage.jsx";
import { useCompany } from "../context/CompanyContext.jsx";
import { useFetch } from "../lib/useFetch.js";

export default function About() {
  const { company } = useCompany();
  const { files } = useSite();
  const { data: categories } = useFetch("/categories");
  const { data: filters } = useFetch("/products/filters");

  return (
    <>
      <title>{`About Us | ${company.companyName}`}</title>
      <PageHeader title="About us">{company.tagline}</PageHeader>

      <section className="wrap grid gap-10 py-14 lg:grid-cols-2 lg:items-center">
        <div className="max-w-xl space-y-4 text-lg">
          <p className="text-2xl leading-snug font-semibold">{company.about}</p>
          <p>
            Our range covers PET water bottles, storage jars, containers and
            everyday household plastics. Many bottle sets come in two designs
            and several colours, with a choice of caps.
          </p>
          <p>
            We supply trade buyers. Send us a list of products and quantities,
            and we will reply with a quotation. We also take enquiries for
            custom mouldings.
          </p>
          <div className="flex flex-wrap gap-3 pt-3">
            <Link to="/products" className="btn btn-primary">
              Browse products
            </Link>
            <Link to="/contact" className="btn btn-outline">
              Contact us
            </Link>
          </div>
        </div>
        <div className="mask bg-studio px-6 pt-10">
          <img
            src="/hero-bottles.webp"
            alt="Phoenix PET water bottles in blue, pink and green"
            width="1436"
            height="1180"
            className="mx-auto w-full max-w-md"
          />
        </div>
      </section>

      <section className="wrap pb-12">
        <h2 className="text-3xl mb-3">Our approach</h2>
        <p className="max-w-2xl mb-12">
          Our aim is to make everyday packaging easy to specify and order. We
          bring standard products and custom moulding enquiries together so
          buyers can plan a range around the way it will be used.
        </p>
        <h2 className="text-3xl mb-8">From brief to bulk order</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            [
              "01 · Define the brief",
              "Tell us how the product will be used, the target capacity and the quantity you need.",
            ],
            [
              "02 · Choose a design",
              "Compare the catalogue with your requirements or discuss a custom moulding, material and closure.",
            ],
            [
              "03 · Agree on quality",
              "Specify the dimensions, finish, fit and any testing documents you need before confirming your order.",
            ],
          ].map(([t, d]) => (
            <div key={t} className="timeline border-t border-line pt-5">
              <b>{t}</b>
              <p className="mt-3">{d}</p>
            </div>
          ))}
        </div>
        {files("factory").map((x) => (
          <figure key={x.file}>
            <img
              loading="lazy"
              className="w-full max-h-96 object-cover mt-8"
              src={"/api/images/" + x.file}
              alt={x.title}
            />
            <figcaption>{x.title}</figcaption>
          </figure>
        ))}
      </section>
      {categories && (
        <section className="wrap pb-14">
          <h2 className="text-2xl sm:text-3xl">What we make</h2>
          <ul className="mt-6 grid gap-x-10 border-t border-line md:grid-cols-2">
            {categories
              .filter((category) => category.count > 0)
              .map((category) => (
                <li
                  key={category._id}
                  className="flex items-center gap-5 border-b border-line py-5"
                >
                  <ProductImage
                    id={category.cover}
                    alt=""
                    className="size-24 shrink-0 bg-studio"
                    loading="lazy"
                  />
                  <div>
                    <h3 className="text-xl font-bold">
                      <Link
                        to={`/products?category=${category.slug}`}
                        className="hover:text-flame"
                      >
                        {category.name}
                      </Link>
                    </h3>
                    <p className="text-muted">{category.description}</p>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      )}

      {filters?.capTypes.length > 0 && (
        <section className="bg-studio">
          <div className="wrap grid gap-8 py-14 sm:grid-cols-2">
            <div>
              <h2 className="text-2xl">Caps and lids</h2>
              <p className="mt-3 text-lg text-muted">
                {filters.capTypes.join(", ")}
              </p>
            </div>
            <div>
              <h2 className="text-2xl">Colours</h2>
              <p className="mt-3 text-lg text-muted">
                {filters.colours.join(", ")}
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
