import "dotenv/config";
import { DatabaseSync } from "node:sqlite";
import { Category, Customer, Order, Product } from "../models";
import { connectDB } from "../lib/db";
import path from "node:path";

const sqlite = new DatabaseSync(path.join(process.cwd(), "data", "meeraj.sqlite3"), { readOnly: true });
const rows = (sql: string) => sqlite.prepare(sql).all() as Record<string, unknown>[];
await connectDB();
for (const product of rows("SELECT id,name,category,price_pkr,stock,active FROM products")) {
  const key = String(product.category);
  const categoryName = ({ hair: "Hair Care", fragrance: "Fragrance", skin: "Skin Care", bath: "Bath & Body" } as Record<string, string>)[key] || key;
  const category = await Category.findOneAndUpdate({ slug: key }, { $setOnInsert: { slug: key, name: categoryName } }, { upsert: true, new: true });
  await Product.findOneAndUpdate({ legacyId: String(product.id) }, { $set: { name: product.name, legacyId: String(product.id), slug: String(product.id), category: category._id, categoryKey: key, price_pkr: product.price_pkr, stock: product.stock, active: Boolean(product.active) } }, { upsert: true, new: true, setDefaultsOnInsert: true });
}
const customers = new Map(rows("SELECT id,name,email,phone,city FROM customers").map((c) => [String(c.id), c]));
for (const [legacyId, c] of customers) await Customer.updateOne({ legacyId }, { $set: { legacyId, name: c.name, email: c.email, phone: c.phone, city: c.city } }, { upsert: true });
const itemsByOrder = new Map<string, Record<string, unknown>[]>();
for (const item of rows("SELECT order_id,product_id,product_name,unit_price_pkr,quantity,line_total_pkr FROM order_items")) {
  const key = String(item.order_id); itemsByOrder.set(key, [...(itemsByOrder.get(key) || []), item]);
}
for (const order of rows("SELECT id,customer_id,status,subtotal_pkr,created_at FROM orders")) {
  const id = String(order.id); const customer = customers.get(String(order.customer_id)); if (!customer) continue;
  const lines = (itemsByOrder.get(id) || []).map((x) => ({ productId: String(x.product_id), name: String(x.product_name), price_pkr: Number(x.unit_price_pkr), quantity: Number(x.quantity), line_total_pkr: Number(x.line_total_pkr) }));
  const date = new Date(String(order.created_at));
  await Order.updateOne({ orderNumber: `LEGACY-${id}` }, { $setOnInsert: { orderNumber: `LEGACY-${id}`, customer: { name: customer.name, email: customer.email, phone: customer.phone, city: customer.city }, items: lines, subtotal_pkr: order.subtotal_pkr, total_pkr: order.subtotal_pkr, status: order.status, paymentProvider: "legacy-whatsapp-cod", paymentStatus: "pending", createdAt: Number.isNaN(date.valueOf()) ? new Date() : date, updatedAt: Number.isNaN(date.valueOf()) ? new Date() : date } }, { upsert: true });
}
console.log(`Migrated ${customers.size} legacy customers as order snapshots, ${itemsByOrder.size} orders, and catalog products into MongoDB. Customer accounts were not created because legacy records have no passwords.`);
sqlite.close();
process.exit(0);
