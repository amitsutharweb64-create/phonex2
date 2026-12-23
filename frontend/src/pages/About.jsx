import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Factory,
  Layers,
  PackageCheck,
  Palette,
  Ruler,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useSite } from "../components/Layout";
import ProductImage from "../components/ProductImage.jsx";
import { useCompany } from "../context/CompanyContext.jsx";
import { useFetch } from "../lib/useFetch.js";
import { imageUrl } from "../lib/api.js";

const ease = [0.22, 1, 0.36, 1];

const process = [
  [
    "01",
    Ruler,
    "Define the brief",
    "Tell us how the product will be used, the target capacity and the quantity you need.",
  ],
  [
    "02",
    Palette,
    "Choose a design",
    "Compare the catalogue with your requirements or discuss a custom moulding, material and closure.",
  ],
  [
    "03",
    PackageCheck,
    "Agree on quality",
    "Specify the dimensions, finish, fit and any testing documents you need before confirming your order.",
  ],
];

const capabilities = [
  [
    Layers,
    "Trade-ready range",
    "Explore bottles, jars and containers across everyday capacities.",
  ],
  [
    Palette,
    "Choice by design",
    "Compare colour, cap and finish options for the way your range will be used.",
  ],
  [
    Factory,
    "Custom enquiries",
    "Bring us your moulding requirements and let’s plan the right next step.",
  ],
];

function introMotion(reduced, delay = 0) {
  if (reduced) return {};
  return {
    initial: { opacity: 0, y: 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.78, delay, ease },
  };
}

function revealMotion(reduced, delay = 0, amount = 0.2) {
  if (reduced) return {};
  return {
    initial: { opacity: 0, y: 34 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount },
    transition: { duration: 0.7, delay, ease },
  };
}

export default function About() {
  const { company } = useCompany();
  const { files } = useSite();
  const { data: categories } = useFetch("/categories");
  const { data: filters } = useFetch("/products/filters");
  const reduced = useReducedMotion();
  const factory = files("factory");
  const intro =
    company.tagline ||
    "Practical packaging for the products people reach for every day.";
  const story =
    company.about ||
    "We make it easier for trade buyers to shape a useful, dependable packaging range.";

  return (
    <>
      <title>{"About Us | " + company.companyName}</title>

      <section className="aboutHero" aria-labelledby="about-hero-title">
        <div className="aboutHeroTexture" aria-hidden="true" />
        <div className="shell aboutHeroInner">
          <motion.div className="aboutHeroCopy" {...introMotion(reduced, 0.04)}>
            <p className="aboutKicker">
              <span aria-hidden="true" />
              About {company.companyName}
            </p>
            <h1 id="about-hero-title">
              Made for
              <strong>everyday life.</strong>
            </h1>
            <p className="aboutHeroLead">{intro}</p>
            <div className="aboutHeroActions">
              <Link className="btn btn-primary" to="/products">
                Explore products <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link className="aboutTextLink" to="/contact?type=quotation">
                Start an enquiry <ArrowUpRight aria-hidden="true" size={17} />
              </Link>
            </div>
            <ul className="aboutHeroChecks" aria-label="Phoenix capabilities">
              <li>
                <Check aria-hidden="true" />
                Trade-focused range
              </li>
              <li>
                <Check aria-hidden="true" />
                Custom moulding enquiries
              </li>
            </ul>
          </motion.div>

          <motion.div
            className="aboutHeroVisual"
            {...introMotion(reduced, 0.17)}
          >
            <div className="aboutHeroGlow" aria-hidden="true" />
            <div className="aboutHeroOrbit aboutHeroOrbitOne" aria-hidden="true" />
            <div className="aboutHeroOrbit aboutHeroOrbitTwo" aria-hidden="true" />
            <div className="aboutHeroDots" aria-hidden="true" />
            <motion.div
              className="aboutBottleStage"
              animate={reduced ? undefined : { y: [0, -10, 0], rotate: [0, 1, 0] }}
              transition={
                reduced
                  ? undefined
                  : { duration: 6.5, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <img
                src="/hero-bottles.webp"
                alt="Phoenix PET water bottles in blue, pink and green"
                width="1436"
                height="1180"
              />
            </motion.div>
            <motion.div
              className="aboutFloatCard aboutFloatCardTop"
              aria-hidden="true"
              animate={reduced ? undefined : { y: [0, -7, 0] }}
              transition={
                reduced
                  ? undefined
                  : { duration: 4.4, repeat: Infinity, ease: "easeInOut", delay: 0.35 }
              }
            >
              <Sparkles size={17} />
              <span>Design choice</span>
            </motion.div>
            <motion.div
              className="aboutFloatCard aboutFloatCardBottom"
              aria-hidden="true"
              animate={reduced ? undefined : { y: [0, 7, 0] }}
              transition={
                reduced
                  ? undefined
                  : { duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.8 }
              }
            >
              <PackageCheck size={17} />
              <span>Built to specify</span>
            </motion.div>
          </motion.div>
        </div>
        <a className="aboutScrollPrompt" href="#about-story">
          Discover our approach
          <span aria-hidden="true" />
        </a>
      </section>

      <section className="aboutStory" id="about-story">
        <div className="shell">
          <div className="aboutStoryIntro">
            <motion.div {...revealMotion(reduced)}>
              <p className="aboutKicker">
                <span aria-hidden="true" />
                The Phoenix way
              </p>
              <h2>Packaging that fits into real life.</h2>
            </motion.div>
            <motion.div className="aboutStoryCopy" {...revealMotion(reduced, 0.1)}>
              <p className="aboutStoryLead">{story}</p>
              <p>
                Our range covers PET water bottles, storage jars, containers and
                everyday household plastics. Many bottle sets come in two designs
                and several colours, with a choice of caps.
              </p>
              <p>
                We supply trade buyers with a clear route from product idea to
                bulk order, including custom moulding enquiries when a standard
                product is not quite the right fit.
              </p>
            </motion.div>
          </div>

          <div className="aboutCapabilityGrid">
            {capabilities.map(([Icon, title, description], index) => (
              <motion.article
                className="aboutCapability"
                key={title}
                {...revealMotion(reduced, index * 0.09, 0.25)}
              >
                <span className="aboutCapabilityIcon">
                  <Icon aria-hidden="true" />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
                <span className="aboutCapabilityNumber" aria-hidden="true">
                  0{index + 1}
                </span>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="aboutProcess" aria-labelledby="about-process-title">
        <div className="shell">
          <motion.div className="aboutSectionHeading" {...revealMotion(reduced)}>
            <p className="aboutKicker">
              <span aria-hidden="true" />
              A clear process
            </p>
            <div>
              <h2 id="about-process-title">From brief to bulk order.</h2>
              <p>
                Bring us the detail you already have. We will help turn it into
                a product decision you can confidently order.
              </p>
            </div>
          </motion.div>

          <div className="aboutProcessGrid">
            {process.map(([number, Icon, title, description], index) => (
              <motion.article
                className="aboutProcessCard"
                key={number}
                {...revealMotion(reduced, index * 0.12, 0.18)}
              >
                <div className="aboutProcessTop">
                  <span>{number}</span>
                  <Icon aria-hidden="true" />
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
                <div className="aboutProcessLine" aria-hidden="true">
                  <i />
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {factory.length > 0 && (
        <section className="aboutFactory" aria-labelledby="about-factory-title">
          <div className="shell">
            <motion.div className="aboutFactoryHeading" {...revealMotion(reduced)}>
              <div>
                <p className="aboutKicker">
                  <span aria-hidden="true" />
                  Behind the range
                </p>
                <h2 id="about-factory-title">Made with the next order in mind.</h2>
              </div>
              <p>
                From familiar favourites to your next custom enquiry, each detail
                has a place in a product range built for everyday use.
              </p>
            </motion.div>
            <div className="aboutFactoryGallery">
              {factory.map((item, index) => (
                <motion.figure
                  className="aboutFactoryImage"
                  key={item.file}
                  {...revealMotion(reduced, index * 0.08, 0.15)}
                >
                  <img
                    loading="lazy"
                    src={imageUrl(item.file)}
                    alt={item.title || "Phoenix Mouldings factory"}
                  />
                  {item.title && <figcaption>{item.title}</figcaption>}
                </motion.figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {categories?.some((category) => category.count > 0) && (
        <section className="aboutCollections" aria-labelledby="about-range-title">
          <div className="shell">
            <motion.div className="aboutRangeHeading" {...revealMotion(reduced)}>
              <p className="aboutKicker">
                <span aria-hidden="true" />
                What we make
              </p>
              <div>
                <h2 id="about-range-title">A range to build around.</h2>
                <p>
                  Start with a familiar product, then compare the options that make
                  it feel right for your customers.
                </p>
              </div>
            </motion.div>
            <ul className="aboutCategoryGrid">
              {categories
                .filter((category) => category.count > 0)
                .map((category, index) => (
                  <motion.li
                    key={category._id}
                    {...revealMotion(reduced, index * 0.07, 0.12)}
                  >
                    <Link
                      className="aboutCategoryCard"
                      to={"/products?category=" + category.slug}
                    >
                      <span className="aboutCategoryImage">
                        <ProductImage
                          id={category.cover}
                          alt=""
                          loading="lazy"
                        />
                      </span>
                      <span className="aboutCategoryContent">
                        <span className="aboutCategoryNumber" aria-hidden="true">
                          0{index + 1}
                        </span>
                        <strong>{category.name}</strong>
                        <small>{category.description}</small>
                        <span className="aboutCategoryArrow" aria-hidden="true">
                          <ArrowUpRight size={18} />
                        </span>
                      </span>
                    </Link>
                  </motion.li>
                ))}
            </ul>
          </div>
        </section>
      )}

      {(filters?.capTypes?.length > 0 || filters?.colours?.length > 0) && (
        <section className="aboutDetails" aria-label="Product options">
          <div className="shell aboutDetailsInner">
            {filters?.capTypes?.length > 0 && (
              <motion.div {...revealMotion(reduced)}>
                <p className="aboutKicker">
                  <span aria-hidden="true" />
                  Finishing details
                </p>
                <h2>Caps and lids for the right fit.</h2>
                <div className="aboutPills">
                  {filters.capTypes.map((cap) => (
                    <span key={cap}>{cap}</span>
                  ))}
                </div>
              </motion.div>
            )}
            {filters?.colours?.length > 0 && (
              <motion.div {...revealMotion(reduced, 0.12)}>
                <p className="aboutKicker">
                  <span aria-hidden="true" />
                  Colour options
                </p>
                <h2>Choice that helps a range stand out.</h2>
                <div className="aboutPills aboutColourPills">
                  {filters.colours.map((colour) => (
                    <span key={colour}>{colour}</span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </section>
      )}

      <section className="aboutCta">
        <div className="shell">
          <motion.div className="aboutCtaPanel" {...revealMotion(reduced)}>
            <div className="aboutCtaGlow" aria-hidden="true" />
            <div>
              <p className="aboutKicker">
                <span aria-hidden="true" />
                Start a conversation
              </p>
              <h2>Have a range in mind?</h2>
              <p>
                Tell us what you need, from product and quantity to material and
                finish. We’ll help you take the next step.
              </p>
            </div>
            <div className="aboutCtaActions">
              <Link className="btn btn-primary" to="/contact?type=quotation">
                Request a quote <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link className="aboutCtaLink" to="/products">
                Browse products <ArrowUpRight aria-hidden="true" size={17} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
