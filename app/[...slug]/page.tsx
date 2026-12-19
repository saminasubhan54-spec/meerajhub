import { StorefrontPage } from "@/components/storefront-page";
export const dynamicParams = false;
export function generateStaticParams() { return ["index.html", "products.html", "about.html", "contact.html", "privacy-policy.html", "refund-policy.html", "terms-and-conditions.html"].map((slug) => ({ slug: [slug] })); }
export default async function StaticStorePage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params; return <StorefrontPage file={slug[0].endsWith(".html") ? slug[0] : `${slug[0]}.html`} />;
}
