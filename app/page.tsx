import Image from "next/image";

const products = [
  {
    name: "Hair Oil",
    image: "/images/hair%20oil.png",
    alt: "Meeraj hair oil",
    width: 1024,
    height: 1536,
  },
  {
    name: "Eau de Parfum",
    image: "/images/perfume.png",
    alt: "Meeraj eau de parfum",
    width: 1254,
    height: 1254,
  },
  {
    name: "Nourishing Cream",
    image: "/images/cream.png",
    alt: "Meeraj nourishing cream",
    width: 1230,
    height: 1278,
  },
  {
    name: "Natural Wooden Comb",
    image: "/images/Comb.png",
    alt: "Meeraj natural wooden comb",
    width: 1122,
    height: 1402,
  },
  {
    name: "Loofah Bath Sponge",
    image: "/images/Sponges.png",
    alt: "Meeraj natural loofah bath sponge",
    width: 1230,
    height: 1278,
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
        <nav className="navigation" aria-label="Main navigation">
          <a href="#top">Home</a>
          <a href="#collection">Collection</a>
        </nav>
        <a className="header-link" href="#collection">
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
            <a className="hero-button" href="#collection">
              Shop all
            </a>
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
                <h2>{product.name}</h2>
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
            <a href="#collection">Featured products</a>
          </div>

          <div className="footer-note">
            <h2>Need a little care?</h2>
            <p>Browse the collection and find your everyday essentials.</p>
            <a href="#collection">Discover the collection <span aria-hidden="true">&rarr;</span></a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>&copy; 2026 Meeraj</span>
          <small>Product enquiries and online ordering are not connected yet.</small>
          <a href="#top">Back to top &uarr;</a>
        </div>
      </footer>
    </>
  );
}
