import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
const pages = new Set(["index.html", "products.html", "about.html", "contact.html", "privacy-policy.html", "refund-policy.html", "terms-and-conditions.html"]);
export async function StorefrontPage({ file }: { file: string }) {
  if (!pages.has(file)) notFound();
  const html = await readFile(path.join(process.cwd(), "content", "storefront", file), "utf8");
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1];
  if (!body) notFound();
  const withAccount = body.replace('<button class="bag-button"', '<a class="icon-btn account-link" href="/account" aria-label="Customer account">Account</a><button class="bag-button"');
  return <div dangerouslySetInnerHTML={{ __html: withAccount }} />;
}
