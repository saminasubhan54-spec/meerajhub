import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { Order, User } from "@/models";
import { setSession } from "@/lib/auth";
const schema = z.object({ name: z.string().min(2).max(80), email: z.string().email(), password: z.string().min(10).max(128) });
export async function POST(req: NextRequest) { const result = schema.safeParse(await req.json().catch(() => null)); if (!result.success) return NextResponse.json({ error: "Provide a valid name, email and password (10+ characters)." }, { status: 400 }); try { await connectDB(); const email = result.data.email.toLowerCase(); if (await User.exists({ email })) return NextResponse.json({ error: "An account with that email already exists." }, { status: 409 }); const user = await User.create({ ...result.data, email, passwordHash: await bcrypt.hash(result.data.password, 12), role: "customer" }); await Order.updateMany({ "customer.email": email, user: { $exists: false } }, { $set: { user: user._id } }); await setSession({ sub: String(user._id), email, role: "customer" }); return NextResponse.json({ user: { id: String(user._id), name: user.name, email, role: user.role } }, { status: 201 }); } catch { return NextResponse.json({ error: "Could not create your account." }, { status: 500 }); } }
