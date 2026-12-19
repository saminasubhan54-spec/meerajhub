import Image from "next/image";

export const products = [
  { name: "Natural Wooden Comb", shortName: "Wooden Comb", category: "Hair care", description: "A simple grooming essential for everyday hair care.", specifications: [{ label: "Material", value: "Natural wood" }, { label: "Finishes", value: "Walnut or amber tortoise" }], image: "/images/Comb.png", alt: "Natural wooden comb", price: "Rs. 1,100", width: 1122, height: 1402 },
  { name: "Nourishing Hair Oil", shortName: "Hair Oil", category: "Hair care", description: "Nourishing hair oil for your everyday hair-care routine.", specifications: [{ label: "Product type", value: "Hair oil" }, { label: "Routine", value: "Everyday hair care" }], image: "/images/hair%20oil.png", alt: "Meeraj nourishing hair oil", price: "Rs. 950", width: 1024, height: 1536 },
  { name: "Eau de Parfum", shortName: "Eau de Parfum", category: "Fragrance", description: "Warm golden amber, white cedarwood and soft botanicals.", specifications: [{ label: "Fragrance type", value: "Eau de Parfum" }, { label: "Available sizes", value: "50 ml or 100 ml" }], image: "/images/perfume.png", alt: "Meeraj eau de parfum", price: "Rs. 3,050", width: 1254, height: 1254 },
  { name: "Nourishing Cream", shortName: "Nourishing Cream", category: "Skin care", description: "Fast-absorbing moisture with a clean, satin finish.", specifications: [{ label: "Product type", value: "Daily skin cream" }, { label: "Available sizes", value: "100 g or 200 g" }], image: "/images/cream.png", alt: "Meeraj nourishing cream", price: "Rs. 950", width: 1230, height: 1278 },
  { name: "Natural Loofah Bath Sponge", shortName: "Loofah Bath Sponge", category: "Bath & body", description: "A natural-fibre sponge for your everyday bath routine.", specifications: [{ label: "Material", value: "Natural fibre" }, { label: "Category", value: "Bath & body" }], image: "/images/Sponges.png", alt: "Natural loofah bath sponge", price: "Rs. 450", width: 1230, height: 1278 },
];

export function PageNavigation({ homeHref = "/" }: { homeHref?: string }) {
  return <nav className="navigation" aria-label="Main navigation">
    <a href={homeHref}>Home</a>
    <div className="desktop-page-links">
      <a href="/about">About Us</a>
      <a href="/contact">Contact Us</a>
      <a href="/products">Collection</a>
    </div>
    <details className="pages-dropdown">
      <summary aria-label="Pages menu" title="Pages">
        <span className="menu-toggle-icon" aria-hidden="true">
          <span className="menu-toggle-icon-line" />
          <span className="menu-toggle-icon-line" />
          <span className="menu-toggle-icon-line" />
        </span>
      </summary>
      <div className="pages-dropdown-menu">
        <a href="/">Home</a>
        <a href="/about">About Us</a>
        <a href="/contact">Contact Us</a>
        <a href="/products">Collection</a>
      </div>
    </details>
  </nav>;
}

export function SiteHeader() {
  return <>
    <div className="announcement"><span className="announcement-mark" aria-hidden="true">◆</span><span>MEERAJ · NATURAL BEAUTY &amp; SELF CARE</span><span className="announcement-mark" aria-hidden="true">◆</span></div>
    <header className="site-header">
      <a className="brand" href="/" aria-label="Meeraj home"><span className="brand-emblem"><Image src="/images/logo.png" alt="" width={80} height={80} priority /></span><span className="brand-copy"><strong>MEERAJ</strong><small>Natural Beauty &amp; Self Care</small></span></a>
      <PageNavigation />
      <a className="header-link" href="/products"><span>Shop collection</span><span aria-hidden="true">&rarr;</span></a>
    </header>
  </>;
}

export function SiteFooter() {
  return <footer className="site-footer"><div className="footer-inner">
    <div className="footer-brand"><a className="footer-brand-lockup" href="/"><span className="footer-logo-tile"><Image src="/images/logo.png" alt="" width={72} height={72} /></span><span className="footer-brand-copy"><strong>MEERAJ</strong><small>Natural Beauty &amp; Self Care</small></span></a><p>Thoughtful beauty and self-care essentials for the little moments in your day.</p></div>
    <div className="footer-links"><h2>Explore</h2><a href="/">Home</a><a href="/products">Collection</a><a href="/about">About Us</a><a href="/contact">Contact</a></div>
    <div className="footer-policies"><h2>Policies</h2><a href="/privacy-policy.html">Privacy Policy</a><a href="/return-policy.html">Return Policy</a><a href="/refund-policy.html">Refund Policy</a><a href="/terms-and-conditions.html">Terms &amp; Conditions</a></div>
    <div className="footer-note"><h2>A little care, every day</h2><p>Find your everyday essentials in the Meeraj collection.</p><a href="/products">Explore the collection <span aria-hidden="true">&rarr;</span></a></div>
  </div><div className="footer-bottom"><span>&copy; 2026 Meeraj</span><small>Natural beauty &amp; self care</small><a href="#top">Back to top &uarr;</a></div></footer>;
}

function ProductGrid() {
  return <div className="product-grid">{products.map((product) => <article className="product-card" key={product.name}>
    <a className="product-image" href="/contact" aria-label={`Ask about ${product.name}`}><Image src={product.image} alt={product.alt} width={product.width} height={product.height} sizes="(max-width: 749px) 50vw, 33vw" /></a>
    <div className="product-card-content">
      <p className="product-category">{product.category}</p>
      <h2>{product.name}</h2>
      <p className="product-description">{product.description}</p>
      <dl className="product-specification-list">
        {product.specifications.map((specification) => <div key={specification.label}><dt>{specification.label}</dt><dd>{specification.value}</dd></div>)}
      </dl>
      <div className="product-card-footer"><strong>{product.price}</strong><a href="/contact">Ask about this item <span aria-hidden="true">&rarr;</span></a></div>
    </div>
  </article>)}</div>;
}

export function HomePage() {
  return <><SiteHeader /><main id="top">
    <section className="hero" aria-label="Meeraj collection"><Image className="hero-image" src="/images/banner.png" alt="Meeraj natural beauty and self-care collection" width={1536} height={1024} priority sizes="100vw" /><div className="hero-overlay" /><div className="hero-content"><p className="hero-eyebrow">Natural beauty, thoughtfully chosen</p><h1>Care for your everyday rituals.</h1><a className="hero-button" href="/products">Explore the collection <span aria-hidden="true">&rarr;</span></a></div></section>
    <section className="collection section-shell" id="collection"><div className="section-heading"><p className="eyebrow">Made for your daily routine</p><h2>Meet the Meeraj collection</h2><p>Simple essentials for hair, skin, fragrance and bath.</p></div><ProductGrid /><div className="center-action"><a className="header-link" href="/products">View all products <span aria-hidden="true">&rarr;</span></a></div></section>
    <section className="home-story"><div><p className="eyebrow">A little more intentional</p><h2>Everyday care, made to feel special.</h2><p>Discover a considered collection of personal care essentials, selected to bring a gentle touch to your everyday routine.</p><a className="text-link" href="/about">Get to know Meeraj <span aria-hidden="true">&rarr;</span></a></div><Image src="/images/cream.png" alt="Meeraj nourishing cream" width={1230} height={1278} /></section>
  </main><SiteFooter /></>;
}

export function ProductsPage() {
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="inner-hero collection-hero">
          <div className="section-shell">
            <p className="eyebrow">The full collection</p>
            <h1>
              Everyday essentials,
              <br />
              <em>all in one place.</em>
            </h1>
            <p>
              Explore product details, available sizes and finishes across our
              beauty and self-care collection.
            </p>
          </div>
        </section>

        <section className="collection section-shell product-page-collection">
          <div className="section-heading">
            <h2>Shop all products</h2>
            <p>{products.length} thoughtful essentials for your daily routine</p>
          </div>
          <ProductGrid />
          <p className="collection-note">
            Availability, final pricing, delivery and payment details are
            confirmed directly with Meeraj before an order is finalized.
          </p>
        </section>

        <section className="collection-faq section-shell" aria-labelledby="collection-faq-title">
          <div className="collection-faq-heading">
            <p className="eyebrow">Need a little help?</p>
            <h2 id="collection-faq-title">Frequently asked questions</h2>
            <p>Quick answers about products, orders and availability.</p>
          </div>
          <div className="collection-faq-grid">
            <details className="collection-faq-item">
              <summary>How do I ask about or order a product?</summary>
              <p>
                Contact Meeraj with the product name. Our team will confirm
                availability and order details with you directly.
              </p>
            </details>
            <details className="collection-faq-item">
              <summary>What sizes are available?</summary>
              <p>
                Eau de Parfum is listed in 50 ml and 100 ml sizes. Nourishing
                Cream is listed in 100 g and 200 g jars. Check with Meeraj for
                current availability.
              </p>
            </details>
            <details className="collection-faq-item">
              <summary>Are prices and availability guaranteed?</summary>
              <p>
                Please confirm the current price and stock with Meeraj before
                placing an order. An enquiry is not a confirmed order.
              </p>
            </details>
            <details className="collection-faq-item">
              <summary>How can I confirm delivery and payment?</summary>
              <p>
                Delivery areas, charges, timing and payment arrangements are
                confirmed directly with Meeraj when your request is reviewed.
              </p>
            </details>
          </div>
        </section>

        <section className="contact-note">
          <div className="section-shell">
            <h2>Need help choosing?</h2>
            <p>
              Contact us for product questions, current availability or help
              with your order.
            </p>
            <a className="hero-button" href="/contact">
              Talk to Meeraj <span aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

export function AboutPage() {
  return <><SiteHeader /><main id="top"><section className="inner-hero about-hero"><div className="section-shell"><p className="eyebrow">Our story</p><h1>Meet <em>Meeraj.</em></h1><p>Natural beauty and self-care, thoughtfully brought into your everyday.</p></div></section><section className="story-layout section-shell"><div className="story-copy"><p className="eyebrow">A clear, simple collection</p><h2>Care for the moments that make up your day.</h2><p>Meeraj brings together personal care essentials for hair, skin, fragrance and bath. We believe everyday care can feel considered, uncomplicated and a little more special.</p><p>From a natural wooden comb to nourishing creams and a favourite fragrance, each product has a place in your daily rituals.</p><a className="header-link" href="/products">Explore our collection <span aria-hidden="true">&rarr;</span></a></div><div className="story-image"><Image src="/images/banner.png" alt="Meeraj natural beauty collection" width={1536} height={1024} /></div></section><section className="values-section"><div className="section-shell"><p className="eyebrow">The Meeraj way</p><h2>Thoughtful care, every day.</h2><div className="values-grid"><article><span>01</span><h3>Everyday essentials</h3><p>A focused collection made to fit naturally into your routine.</p></article><article><span>02</span><h3>Simple choices</h3><p>Clear product details help you find what feels right for you.</p></article><article><span>03</span><h3>Here to help</h3><p>Have a question? Our team is ready to help with product enquiries.</p></article></div></div></section></main><SiteFooter /></>;
}

export function ContactPage() {
  return <><SiteHeader /><main id="top"><section className="inner-hero contact-hero"><div className="section-shell"><p className="eyebrow">We’re here to help</p><h1>Let’s talk <em>Meeraj.</em></h1><p>Questions about a product or your order? Get in touch with our team.</p></div></section><section className="contact-layout section-shell"><div><p className="eyebrow">Customer care</p><h2>We’d love to hear from you.</h2><p>Reach us by WhatsApp or email for product questions, availability and order enquiries.</p></div><div className="contact-cards"><a className="contact-card" href="https://wa.me/923121400272"><span className="contact-card-icon">01</span><span><small>WhatsApp</small><strong>+92 312 1400272</strong></span><span aria-hidden="true">↗</span></a><a className="contact-card" href="https://wa.me/923333333985"><span className="contact-card-icon">02</span><span><small>WhatsApp</small><strong>+92 333 3333985</strong></span><span aria-hidden="true">↗</span></a><a className="contact-card" href="mailto:meerajhubb@gmail.com"><span className="contact-card-icon">03</span><span><small>Email</small><strong>meerajhubb@gmail.com</strong></span><span aria-hidden="true">↗</span></a></div></section><section className="contact-note"><div className="section-shell"><h2>Need help choosing?</h2><p>Tell us what you’re looking for and we’ll be happy to point you in the right direction.</p><a className="hero-button" href="/products">Browse all products <span aria-hidden="true">&rarr;</span></a></div></section></main><SiteFooter /></>;
}

export function LegalPage({ title, intro, sections }: { title: string; intro: string; sections: { heading: string; body: string }[] }) {
  return <><SiteHeader /><main id="top"><section className="inner-hero legal-hero"><div className="section-shell"><p className="eyebrow">Meeraj information</p><h1>{title}</h1><p>{intro}</p></div></section><section className="legal-content section-shell">{sections.map((section) => <article key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></article>)}</section></main><SiteFooter /></>;
}
