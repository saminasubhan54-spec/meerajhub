import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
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
    expect(markup).toContain("Featured products");
    expect(markup).toContain("Shop collection");
    expect(markup).toContain('src="/images/hair%20oil.png"');
    expect(markup.match(/class="product-card"/g)).toHaveLength(5);
  });
});
