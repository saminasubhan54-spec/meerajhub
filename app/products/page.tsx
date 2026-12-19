import type { Metadata } from "next";
import { ProductsPage } from "@/components/meeraj-pages";

export const metadata: Metadata = {
  title: "Collection | Meeraj",
  description:
    "Explore Meeraj hair care, fragrance, skin care and bath essentials with product details and available options.",
};

export default function CollectionPage() {
  return <ProductsPage />;
}
