import type { Metadata } from "next";
import { ContactPage } from "@/components/meeraj-pages";

export const metadata: Metadata = {
  title: "Contact Us | Meeraj",
  description:
    "Contact Meeraj for product information, availability and order assistance.",
};

export default function ContactUsPage() {
  return <ContactPage />;
}
