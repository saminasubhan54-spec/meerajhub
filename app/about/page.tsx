import type { Metadata } from "next";
import { AboutPage } from "@/components/meeraj-pages";

export const metadata: Metadata = {
  title: "About Us | Meeraj",
  description:
    "Learn about Meeraj and our focused collection of everyday beauty and self-care essentials.",
};

export default function AboutUsPage() {
  return <AboutPage />;
}
