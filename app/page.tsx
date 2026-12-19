import Image from "next/image";
import { PageNavigation } from "../components/meeraj-pages";

const products = [
  {
    name: "Hair Oil",
    image: "/images/hair%20oil.png",
    alt: "Meeraj hair oil",
    width: 1024,
    height: 1536,
    category: "Hair care",
    description: "Nourishing oil for your everyday hair-care routine.",
    specifications: ["Hair oil", "Everyday routine"],
  },
  {
    name: "Eau de Parfum",
    image: "/images/perfume.png",
    alt: "Meeraj eau de parfum",
    width: 1254,
    height: 1254,
    category: "Fragrance",
    description: "A classic eau de parfum for your daily fragrance ritual.",
    specifications: ["Eau de Parfum", "50 ml / 100 ml"],
  },
  {
    name: "Nourishing Cream",
    image: "/images/cream.png",
    alt: "Meeraj nourishing cream",
    width: 1230,
    height: 1278,
    category: "Skin care",
    description: "Fast-absorbing moisture with a soft, satin finish.",
    specifications: ["Daily cream", "100 g / 200 g jars"],
  },
  {
    name: "Natural Wooden Comb",
    image: "/images/Comb.png",
    alt: "Meeraj natural wooden comb",
    width: 1122,
    height: 1402,
    category: "Hair care",
    description: "A natural wood grooming essential for everyday use.",
    specifications: ["Natural wood", "Walnut / Amber tortoise finish"],
  },
  {
    name: "Loofah Bath Sponge",
    image: "/images/Sponges.png",
    alt: "Meeraj natural loofah bath sponge",
    width: 1230,
    height: 1278,
    category: "Bath & body",
    description: "A natural-fibre sponge for your everyday bath routine.",
    specifications: ["Natural fibre", "Bath & body"],
  },
];

export default function Home() {
  return (
    <>
      <div className="announcement">
        <span className="announcement-mark" aria-hidden="true">
          ◆
        </span>
        <span>MEERAJ - NATURAL BEAUTY &amp; SELF CARE</span>
        <span className="announcement-mark" aria-hidden="true">
          ◆
        </span>
      </div>
      <header className="site-header" id="top">
        <a className="brand" href="#top" aria-label="Meeraj home">
          <span className="brand-emblem">
            <Image
              src="/images/logo.png"
              alt=""
              width={80}
              height={80}
              priority
            />
          </span>
          <span className="brand-copy">
            <strong>MEERAJ</strong>
            <small>Natural Beauty &amp; Self Care</small>
          </span>
        </a>
        <PageNavigation homeHref="#top" />
        <a className="header-link" href="/products">
          <span>Shop collection</span>
          <span aria-hidden="true">&rarr;</span>
        </a>
      </header>

      <main>
        <section className="hero" aria-label="Browse our latest products">
          <Image
            className="hero-image"
            src="/images/banner.png"
            alt="Meeraj natural beauty and self-care collection"
            width={1536}
            height={1024}
            priority
            sizes="100vw"
          />
          <div className="hero-overlay" />
          <div className="hero-content">
            <h1>Browse our latest products</h1>
            <a className="hero-button" href="/products">
              Shop all
            </a>
          </div>
        </section>

        <section className="home-story section-shell" aria-labelledby="home-story-title">
          <div className="home-story-copy">
            <p className="eyebrow">Everyday care, thoughtfully chosen</p>
            <h2 id="home-story-title">Small rituals. A little more care.</h2>
            <p>
              Meeraj brings together beauty and self-care essentials for the
              moments that make up your day. Explore a considered collection
              for hair, skin, fragrance and bath.
            </p>
            <a className="text-link" href="/about">
              Get to know Meeraj <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
          <div className="home-story-image">
            <Image
              src="/images/cream.png"
              alt="Meeraj nourishing cream for your everyday care routine"
              width={1230}
              height={1278}
              sizes="(max-width: 749px) 100vw, 45vw"
            />
          </div>
        </section>

        <section className="home-values" aria-label="The Meeraj approach">
          <div className="section-shell home-values-grid">
            <article>
              <span>01</span>
              <h2>Everyday essentials</h2>
              <p>Find simple additions for your hair, skin and self-care routine.</p>
            </article>
            <article>
              <span>02</span>
              <h2>A considered collection</h2>
              <p>Browse beauty, fragrance and bath favourites together.</p>
            </article>
            <article>
              <span>03</span>
              <h2>Here when you need us</h2>
              <p>Reach out to our team with product and order questions.</p>
            </article>
          </div>
        </section>

        <section className="collection section-shell" id="collection">
          <div className="section-heading">
            <h2>Featured products</h2>
          </div>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.name}>
                <div className="product-image">
                  <Image
                    src={product.image}
                    alt={product.alt}
                    width={product.width}
                    height={product.height}
                    sizes="(max-width: 749px) 50vw, 25vw"
                  />
                </div>
                <div className="product-card-content">
                  <p className="product-category">{product.category}</p>
                  <h2>{product.name}</h2>
                  <p className="product-description">{product.description}</p>
                  <ul className="product-specifications" aria-label={`${product.name} specifications`}>
                    {product.specifications.map((specification) => (
                      <li key={specification}>{specification}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <a className="footer-brand-lockup" href="#top" aria-label="Meeraj home">
              <span className="footer-logo-tile">
                <Image
                  src="/images/logo.png"
                  alt=""
                  width={72}
                  height={72}
                />
              </span>
              <span className="footer-brand-copy">
                <strong>MEERAJ</strong>
                <small>Natural Beauty &amp; Self Care</small>
              </span>
            </a>
            <p>Beauty and self-care essentials for the little moments in your day.</p>
          </div>

          <div className="footer-links">
            <h2>Explore</h2>
            <a href="#top">Home</a>
            <a href="/products">Collection</a>
            <a href="/about">About Us</a>
            <a href="/contact">Contact Us</a>
          </div>

          <div className="footer-policies">
            <h2>Policies</h2>
            <a href="/privacy-policy.html">Privacy Policy</a>
            <a href="/return-policy.html">Return Policy</a>
            <a href="/refund-policy.html">Refund Policy</a>
            <a href="/terms-and-conditions.html">Terms &amp; Conditions</a>
          </div>

          <div className="footer-note">
            <h2>Need a little care?</h2>
            <p>Browse the collection and find your everyday essentials.</p>
            <a href="/products">Discover the collection <span aria-hidden="true">&rarr;</span></a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; 2026 Meeraj</span>
          <small>Natural beauty &amp; self care</small>
          <a href="#top">Back to top &uarr;</a>
        </div>
      </footer>
    </>
  );
}
