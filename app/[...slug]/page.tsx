import { StorefrontPage } from "@/components/storefront-page";
import { LegalPage } from "@/components/meeraj-pages";

export const dynamicParams = false;

const legalPages: Record<
  string,
  {
    title: string;
    intro: string;
    sections: { heading: string; body: string }[];
  }
> = {
  "privacy-policy.html": {
    title: "Privacy Policy",
    intro:
      "How Meeraj handles your cart selections, order requests and WhatsApp enquiries.",
    sections: [
      {
        heading: "Information on this website",
        body:
          "Your browser keeps your cart selections saved so you do not lose them while browsing. When you submit an order request, your name, email address, phone number, optional city, selected products and quantities are shared with Meeraj to review and confirm your order.",
      },
      {
        heading: "WhatsApp enquiries",
        body:
          "After submitting a request, you can open a prefilled WhatsApp message for our support team. Messages are only sent when you press Send in WhatsApp. The contact form also prepares a WhatsApp message from the details you enter. WhatsApp handles messages under its own privacy terms.",
      },
      {
        heading: "Your privacy and support",
        body:
          "Please avoid entering sensitive payment or card information in any enquiry or order form. If you would like your contact or order details updated or removed, please message Meeraj directly on WhatsApp.",
      },
    ],
  },
  "return-policy.html": {
    title: "Return Policy",
    intro:
      "Meeraj's return and exchange terms have not yet been confirmed. Please check with us before ordering.",
    sections: [
      {
        heading: "Before requesting a return",
        body:
          "Please contact Meeraj on WhatsApp to ask about returns or exchanges before ordering. Ask for the applicable terms in writing before you confirm a purchase.",
      },
      {
        heading: "Details not yet confirmed",
        body:
          "The return period, item-condition requirements, handling of damaged or incorrect items, and return costs have not yet been confirmed. No specific return or replacement outcome is promised on this page.",
      },
    ],
  },
  "refund-policy.html": {
    title: "Refund Policy",
    intro:
      "Meeraj has not yet confirmed refund eligibility, methods or processing times.",
    sections: [
      {
        heading: "Refund enquiries",
        body:
          "Please contact Meeraj on WhatsApp to ask about a refund before ordering. Ask for the applicable terms in writing before you confirm a purchase.",
      },
      {
        heading: "Details not yet confirmed",
        body:
          "Refund eligibility, refund methods and processing times have not yet been confirmed. No specific refund outcome is promised on this page.",
      },
    ],
  },
  "terms-and-conditions.html": {
    title: "Terms & Conditions",
    intro:
      "Order requests, pricing, delivery and payment guidelines for shopping with Meeraj. All orders are reviewed and confirmed directly with Meeraj before dispatch.",
    sections: [
      {
        heading: "Product enquiries and order requests",
        body:
          "This website lets visitors select Comb, Hair Oil, Perfume, Cream or Natural Loofah Bath Sponge and submit an order request. Every request stays pending confirmation until our team confirms availability and dispatch with you.",
      },
      {
        heading: "Prices and product details",
        body:
          "Product prices shown on the store reflect current listed prices in PKR. Please confirm item availability and the final total with Meeraj on WhatsApp before finalizing your order.",
      },
      {
        heading: "Delivery, payment and cancellations",
        body:
          "Delivery areas, delivery fees, estimated shipping times, accepted payment methods, and any order changes or cancellations are confirmed directly with Meeraj when your request is reviewed.",
      },
    ],
  },
};

const staticPages = [
  "index.html",
  "products.html",
  "about.html",
  "contact.html",
  ...Object.keys(legalPages),
];

export function generateStaticParams() {
  return staticPages.map((slug) => ({ slug: [slug] }));
}

export default async function StaticStorePage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const file = slug[0].endsWith(".html") ? slug[0] : `${slug[0]}.html`;
  const legalPage = legalPages[file];

  if (legalPage) {
    return <LegalPage {...legalPage} />;
  }

  return <StorefrontPage file={file} />;
}
