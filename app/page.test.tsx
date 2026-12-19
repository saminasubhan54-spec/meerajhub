import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ContactPage, ProductsPage } from "../components/meeraj-pages";
import Home from "./page";

vi.mock("next/image", async () => {
  const React = await import("react");

  return {
    default: (
      props: React.ComponentProps<"img"> & {
      fill?: boolean;
      priority?: boolean;
      },
    ) => {
      const { fill, priority, ...imageProps } = props;
      void fill;
      void priority;

      return React.createElement("img", imageProps);
    },
  };
});

describe("Meeraj home page", () => {
  it("renders the announcement, banner, and featured product cards", () => {
    const markup = renderToStaticMarkup(createElement(Home));

    expect(markup).toContain("MEERAJ - NATURAL BEAUTY &amp; SELF CARE");
    expect(markup).toContain("Browse our latest products");
    expect(markup).toContain("Small rituals. A little more care.");
    expect(markup).toContain("A considered collection");
    expect(markup).toContain("Featured products");
    expect(markup).toContain("50 ml / 100 ml");
    expect(markup).toContain("100 g / 200 g jars");
    expect(markup).toContain("Natural fibre");
    expect(markup).toContain("Shop collection");
    expect(markup).toContain('href="/products">Collection</a>');
    expect(markup).toContain("Privacy Policy");
    expect(markup).toContain("Return Policy");
    expect(markup).toContain("Refund Policy");
    expect(markup).toContain("Terms &amp; Conditions");
    expect(markup).not.toContain("Product enquiries and online ordering are not connected yet.");
    expect(markup).toContain('href="/privacy-policy.html"');
    expect(markup).toContain('href="/return-policy.html"');
    expect(markup).toContain('aria-label="Pages menu"');
    expect(markup.match(/class="menu-toggle-icon-line"/g)).toHaveLength(3);
    expect(markup).toContain('href="/">Home</a>');
    expect(markup).toContain('href="/products">Collection</a>');
    expect(markup).toContain('href="/about">About Us</a>');
    expect(markup).toContain('href="/contact">Contact Us</a>');
    expect(markup).toContain('class="desktop-page-links"');
    expect(markup).toContain('href="/terms-and-conditions.html">Terms &amp; Conditions</a>');
    expect(markup.match(/href="\/privacy-policy\.html"/g)).toHaveLength(1);
    expect(markup.match(/href="\/return-policy\.html"/g)).toHaveLength(1);
    expect(markup.match(/href="\/refund-policy\.html"/g)).toHaveLength(1);
    expect(markup).toContain('src="/images/hair%20oil.png"');
    expect(markup.match(/class="product-card"/g)).toHaveLength(5);
    expect(markup.match(/class="product-specifications"/g)).toHaveLength(5);
  });
});

describe("Meeraj collection page", () => {
  it("shows product descriptions and specifications for the full collection", () => {
    const markup = renderToStaticMarkup(createElement(ProductsPage));

    expect(markup).toContain("Shop all products");
    expect(markup).toContain("Available sizes");
    expect(markup).toContain("Natural wood");
    expect(markup).toContain("Natural fibre");
    expect(markup).toContain("Ask about this item");
    expect(markup).toContain("Frequently asked questions");
    expect(markup).toContain("How do I ask about or order a product?");
    expect(markup.match(/class="product-card"/g)).toHaveLength(5);
  });
});

describe("Meeraj contact page", () => {
  it("uses the updated contact email", () => {
    const markup = renderToStaticMarkup(createElement(ContactPage));

    expect(markup).toContain('href="mailto:meerajhubb@gmail.com"');
    expect(markup).toContain("meerajhubb@gmail.com");
    expect(markup).toContain('aria-label="Pages menu"');
  });
});
