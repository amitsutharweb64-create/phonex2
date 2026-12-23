import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Pause,
  Play,
  Download,
  Mouse,
  Layers,
  PackageCheck,
  Palette,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Keyboard, A11y } from "swiper/modules";
import "swiper/css";
import { motion } from "framer-motion";
import Lenis from "lenis";
import { useSite } from "../components/Layout";
import { useCompany } from "../context/CompanyContext";
import { useFetch } from "../lib/useFetch";
import { imageUrl } from "../lib/api";
import ProductCard from "../components/ProductCard";
const slides = [
  [
    "bottles",
    "Premium",
    "Bottles",
    "Explore PET water bottles in a range of colours, sizes and cap styles for your next bulk order.",
    ["aqua", "pink", "blue"],
    "#fff5e8",
    "#ffae55",
  ],
  [
    "jars",
    "Storage",
    "Jars",
    "Explore steel lids, printed designs and a choice of sizes for everyday storage.",
    ["jar"],
    "#eaf5ff",
    "#79c1eb",
  ],
  [
    "containers",
    "Everyday",
    "Containers",
    "Browse the Punch collection and find the right capacity for your range.",
    ["punch"],
    "#fff0f4",
    "#fb96b7",
  ],
  [
    "household",
    "Household",
    "Essentials",
    "Discover colourful organisers and waste paper bins for homes and workspaces.",
    ["bin"],
    "#fff5df",
    "#ffc355",
  ],
];
const url = (k) => "/products?category=" + k;
const reduced = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  navigator.hardwareConcurrency <= 2;
function Hero() {
  const { files } = useSite(),
    custom = files("hero"),
    list = custom.length
      ? custom.map((x) => [
          x.category,
          x.title,
          "",
          "Explore the collection and request pricing for your order.",
          [imageUrl(x.file)],
          "#fff5e8",
          "#ffae55",
        ])
      : slides;
  const [i, go] = useState(0),
    [paused, pause] = useState(reduced),
    [hover, hold] = useState(false),
    ref = useRef(),
    start = useRef(0);
  const [key, first, last, description, images, bg, accent] =
    list[i % list.length];
  const move = (n) => {
    go((j) => (j + n + list.length) % list.length);
    pause(true);
  };
  return (
    <section
      className="hero"
      style={{ "--bg": bg, "--accent": accent }}
      onTouchStart={(e) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        let dx = e.changedTouches[0].clientX - start.current;
        if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1);
      }}
      onPointerMove={(e) => {
        if (!reduced() && e.pointerType === "mouse")
          ref.current.style.transform =
            "translate(" +
            (e.clientX / innerWidth - 0.5) * 19 +
            "px," +
            (e.clientY / innerHeight - 0.5) * 15 +
            "px)";
      }}
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
    >
      <div className="shell heroInner">
        <div className="copy" key={first}>
          <div className="eyebrow">
            <i />
            Phoenix Mouldings
          </div>
          <h1 className={first.length > 9 || last.length > 9 ? "compact" : ""}>
            <span>{first}</span>
            <span>
              {last}
              <em>.</em>
            </span>
          </h1>
          <p>{description}</p>
          <div
            className="buttons"
            onPointerMove={(e) => {
              const a = e.target.closest("a");
              if (!a || reduced() || e.pointerType !== "mouse") return;
              const r = a.getBoundingClientRect();
              a.style.translate =
                (e.clientX - r.left - r.width / 2) * 0.06 +
                "px " +
                (e.clientY - r.top - r.height / 2) * 0.12 +
                "px";
            }}
            onPointerOut={(e) => {
              const a = e.target.closest("a");
              if (a) a.style.translate = "";
            }}
          >
            <Link className="btn btn-primary" to={url(key)}>
              Explore Products <ArrowRight size={19} />
            </Link>
            <Link className="btn btn-outline" to="/contact?type=quotation">
              Get a Quote <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
        <div className="stage" ref={ref}>
          <div className="sun" />
          <div className="orbit" />
          <div className="still" key={key + first}>
            {images.map((x, j) => (
              <div
                className={images.length === 1 ? "solo" : "piece part" + j}
                key={x}
              >
                <img
                  fetchPriority="high"
                  alt={first + " " + last}
                  src={x.startsWith("/") ? x : "/" + x + ".webp"}
                />
              </div>
            ))}
          </div>
        </div>
        {list.length > 1 && (
          <div className="controls">
            <button
              className="round"
              aria-label="Previous slide"
              onClick={() => move(-1)}
            >
              <ArrowLeft />
            </button>
            <button
              className="round"
              aria-label="Next slide"
              onClick={() => move(1)}
            >
              <ArrowRight />
            </button>
            <strong>{String((i % list.length) + 1).padStart(2, "0")}</strong>
            <div className="track">
              <div
                key={i + first}
                style={{
                  animationPlayState: paused || hover ? "paused" : "running",
                }}
                onAnimationEnd={() => go((j) => (j + 1) % list.length)}
              />
            </div>
            <span>{String(list.length).padStart(2, "0")}</span>
            <button
              aria-label={paused ? "Play slides" : "Pause slides"}
              onClick={() => pause(!paused)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        )}
        <a href="#collections" className="scroll">
          <Mouse size={18} /> Scroll to explore
        </a>
      </div>
    </section>
  );
}
function Story() {
  const shouldReduce = reduced();
  const cardMotion = shouldReduce
    ? {}
    : {
        initial: { opacity: 0, y: 32 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
      };
  const imageMotion = shouldReduce
    ? {}
    : {
        initial: { opacity: 0, scale: 0.9, y: 20 },
        whileInView: { opacity: 1, scale: 1, y: 0 },
        viewport: { once: true, amount: 0.35 },
        transition: { duration: 0.72, delay: 0.12, ease: [0.22, 1, 0.36, 1] },
      };
  const collections = [
    [
      "Bottle collection",
      "From compact 500 ml designs to 1 litre bottles, compare cap styles and pack sizes side by side.",
      "blue",
      "bottles",
    ],
    [
      "Jar collection",
      "Explore the Platinum series with steel lids and the printed Sadabahar range.",
      "jar",
      "jars",
    ],
  ];
  return (
    <section className="story" aria-label="Explore collections">
      <div className="shell storyGrid">
        {collections.map(([title, copy, img, k], i) => (
          <motion.article
            className={`storyCard storyCard--${k}`}
            key={title}
            {...cardMotion}
          >
            <div className="storyCopy">
              <p className="eyebrow">0{i + 1} / Collections</p>
              <h2>{title}</h2>
              <p>{copy}</p>
              <Link className="btn btn-primary" to={url(k)}>
                Explore collection <ArrowRight />
              </Link>
            </div>
            <div className="storyVisual">
              <motion.img
                {...imageMotion}
                loading="lazy"
                src={`/${img}.webp`}
                alt={title}
              />
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
export default function Home() {
  const { cats, files, catalogue } = useSite(),
    { company } = useCompany(),
    { data } = useFetch("/products?featured=true&limit=24"),
    gallery = files("gallery");
  useEffect(() => {
    if (!reduced() && matchMedia("(pointer:fine)").matches) {
      const l = new Lenis({ autoRaf: true, anchors: true });
      return () => l.destroy();
    }
  }, []);
  return (
    <>
      <title>Phoenix Mouldings | Bottles, jars &amp; containers</title>
      <Hero />
      <section className="shell section" id="collections">
        <div className="eyebrow">Product range</div>
        <div className="head">
          <h2>Browse by category</h2>
          <Link to="/products">All products ↗</Link>
        </div>
        <div className="categories">
          {cats
            ?.filter((c) => c.count)
            .map((c, i) => (
              <Link
                key={c.slug}
                to={url(c.slug)}
                style={{ background: slides[i % 4][5] }}
              >
                <img
                  loading="lazy"
                  alt=""
                  src={
                    slides.find((x) => x[0] === c.slug)
                      ? "/" +
                        slides.find((x) => x[0] === c.slug)[4][0] +
                        ".webp"
                      : imageUrl(c.cover)
                  }
                />
                <b>{c.name}</b>
                <ArrowUpRight />
              </Link>
            ))}
        </div>
      </section>
      {data?.products.length > 0 && (
        <section className="shell section">
          <div className="head">
            <h2>Featured products</h2>
            <div className="flex gap-2">
              <button aria-label="Previous product" className="round prev">
                <ArrowLeft />
              </button>
              <button aria-label="Next product" className="round next">
                <ArrowRight />
              </button>
            </div>
          </div>
          <Swiper
            modules={[Navigation, Keyboard, A11y]}
            keyboard
            navigation={{ prevEl: ".prev", nextEl: ".next" }}
            slidesPerView={2}
            spaceBetween={12}
            breakpoints={{
              740: { slidesPerView: 3, spaceBetween: 20 },
              1100: { slidesPerView: 4, spaceBetween: 26 },
            }}
          >
            {data.products.map((p) => (
              <SwiperSlide key={p.slug}>
                <ProductCard product={p} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}
      <div>
        <Story />
      </div>
      <section className="shell section">
        <p className="eyebrow">Why Phoenix</p>
        <h2>Made in Hyderabad.</h2>
        <p className="max-w-xl mb-6 text-lg">{company.about}</p>
        <Link to="/about" className="link">
          About us ↗
        </Link>
        <div className="grid md:grid-cols-3 gap-8 mt-10">
          {[
            [
              Layers,
              "Product range",
              "Compare bottles, jars and containers in one catalogue.",
            ],
            [
              Palette,
              "Custom moulding",
              "Share your design, dimensions and material requirements.",
            ],
            [
              PackageCheck,
              "Trade enquiries",
              "Request a single quote for multiple sizes and colours.",
            ],
          ].map(([Icon, t, p]) => (
            <div key={t} className="border-t border-line pt-6">
              <Icon className="text-flame" />
              <h3 className="font-bold text-xl my-3">{t}</h3>
              {p}
            </div>
          ))}
        </div>
      </section>
      <div className="gallery">
        {gallery.length
          ? gallery.map((x) => (
              <img
                loading="lazy"
                key={x.file}
                src={imageUrl(x.file)}
                alt={x.title}
              />
            ))
          : [1, 2, 3].map((i) => (
              <img
                loading="lazy"
                key={i}
                alt="Phoenix jar photography"
                src={"/gallery" + i + ".webp"}
              />
            ))}
      </div>
      <section className="bulk">
        <div className="shell section">
          {files("banner")[0] && (
            <img
              className="max-h-72 rounded-2xl mb-6"
              loading="lazy"
              src={imageUrl(files("banner")[0].file)}
              alt=""
            />
          )}
          <h2>{files("banner")[0]?.title || "Planning a bulk order?"}</h2>
          <div className="flex gap-3 flex-wrap">
            <Link className="btn btn-primary" to="/contact?type=quotation">
              Get a Quote <ArrowUpRight />
            </Link>
            <a className="btn btn-outline" href={catalogue} download>
              <Download size={18} /> Download catalogue
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
