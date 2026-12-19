import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { Order, Product } from "@/models";
import { requireAdmin, unauthorized } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!await requireAdmin(req)) return unauthorized();
  await connectDB();
  return NextResponse.json(await Order.find().sort({ createdAt: -1 }).limit(500).lean());
}

export async function PATCH(req: NextRequest) {
  if (!await requireAdmin(req)) return unauthorized();
  const parsed = z.object({ id: z.string(), status: z.enum(["pending_confirmation", "pending", "confirmed", "paid", "processing", "shipped", "delivered", "cancelled", "refunded"]) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid status update." }, { status: 400 });
  await connectDB();
  const order = await Order.findById(parsed.data.id);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  const previousStatus = order.status;
  if (previousStatus === parsed.data.status) return NextResponse.json(order);

  if (parsed.data.status === "confirmed" && previousStatus !== "confirmed") {
    const reserved: Array<{ productId: string; quantity: number }> = [];
    for (const item of order.items) {
      const product = item.product ? await Product.findById(item.product) : await Product.findOne({ legacyId: item.productId });
      if (!product || product.stock == null) continue;
      const result = await Product.updateOne({ _id: product._id, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } });
      if (!result.modifiedCount) {
        for (const held of reserved) await Product.updateOne({ _id: held.productId }, { $inc: { stock: held.quantity } });
        return NextResponse.json({ error: `Not enough stock for ${product.name}.` }, { status: 409 });
      }
      reserved.push({ productId: String(product._id), quantity: item.quantity });
    }
    const updated = await Order.findOneAndUpdate({ _id: order._id, status: previousStatus }, { status: "confirmed" }, { new: true });
    if (!updated) {
      for (const held of reserved) await Product.updateOne({ _id: held.productId }, { $inc: { stock: held.quantity } });
      return NextResponse.json({ error: "The order changed during confirmation. Refresh and try again." }, { status: 409 });
    }
    return NextResponse.json(updated);
  }

  const updated = await Order.findOneAndUpdate({ _id: order._id, status: previousStatus }, { status: parsed.data.status }, { new: true });
  if (!updated) return NextResponse.json({ error: "The order changed. Refresh and try again." }, { status: 409 });
  if (previousStatus === "confirmed" && parsed.data.status === "cancelled") {
    for (const item of order.items) {
      const product = item.product ? await Product.findById(item.product) : await Product.findOne({ legacyId: item.productId });
      if (product && product.stock != null) await Product.updateOne({ _id: product._id }, { $inc: { stock: item.quantity } });
    }
  }
  return NextResponse.json(updated);
}
