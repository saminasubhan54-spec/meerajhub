import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { Cart, Product } from "@/models";
import { getSession } from "@/lib/auth";
import { productMatch } from "@/lib/product-query";

async function getCart() {
  const session = await getSession();
  const jar = await cookies();
  let sessionId = jar.get("meeraj_cart")?.value;
  if (!session && !sessionId) {
    sessionId = randomUUID();
    jar.set("meeraj_cart", sessionId, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
  }
  const filter = session ? { user: session.sub } : { sessionId };
  let cart = await Cart.findOne(filter);
  if (!cart) cart = await Cart.create({ ...filter, items: [] });
  return cart;
}
const productFields = "legacyId name slug price_pkr images stock active";

export async function GET() {
  await connectDB(); const cart = await getCart(); await cart.populate("items.product", productFields); return NextResponse.json(cart);
}
export async function POST(req: NextRequest) {
  const data = z.object({ productId: z.string(), quantity: z.number().int().min(1).max(99), variant: z.string().max(100).optional() }).safeParse(await req.json().catch(() => null));
  if (!data.success) return NextResponse.json({ error: "Invalid cart item." }, { status: 400 });
  await connectDB(); const product = await Product.findOne({ ...productMatch(data.data.productId), active: true });
  if (!product) return NextResponse.json({ error: "Product not available." }, { status: 404 });
  const cart = await getCart(); const item = cart.items.find((entry: any) => String(entry.product) === String(product._id) && entry.variant === (data.data.variant || ""));
  if (item) item.quantity = Math.min(99, item.quantity + data.data.quantity); else cart.items.push({ product: product._id, quantity: data.data.quantity, variant: data.data.variant || "" });
  await cart.save(); await cart.populate("items.product", productFields); return NextResponse.json(cart);
}
export async function PATCH(req: NextRequest) {
  const data = z.object({ productId: z.string(), quantity: z.number().int().min(0).max(99) }).safeParse(await req.json().catch(() => null));
  if (!data.success) return NextResponse.json({ error: "Invalid cart quantity." }, { status: 400 });
  await connectDB(); const cart = await getCart(); const product = await Product.findOne(productMatch(data.data.productId));
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  const item = cart.items.find((entry: any) => String(entry.product) === String(product._id));
  if (item) { if (data.data.quantity === 0) cart.items.splice(cart.items.indexOf(item), 1); else item.quantity = data.data.quantity; }
  await cart.save(); await cart.populate("items.product", productFields); return NextResponse.json(cart);
}
export async function DELETE(req: NextRequest) {
  await connectDB(); const id = req.nextUrl.searchParams.get("productId"); const cart = await getCart();
  if (id) { const product = await Product.findOne(productMatch(id)); if (product) cart.items = cart.items.filter((entry: any) => String(entry.product) !== String(product._id)); }
  else cart.items = [];
  await cart.save(); return NextResponse.json(cart);
}
