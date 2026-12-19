import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { User } from "@/models";
import { setSession } from "@/lib/auth";
const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
export async function POST(req: NextRequest) { const result = schema.safeParse(await req.json().catch(() => null)); if (!result.success) return NextResponse.json({ error: "Invalid email or password." }, { status: 400 }); try { await connectDB(); const user = await User.findOne({ email: result.data.email.toLowerCase() }); if (!user || !(await bcrypt.compare(result.data.password, user.passwordHash))) return NextResponse.json({ error: "Invalid email or password." }, { status: 401 }); await setSession({ sub: String(user._id), email: user.email, role: user.role }); return NextResponse.json({ user: { id: String(user._id), name: user.name, email: user.email, role: user.role } }); } catch { return NextResponse.json({ error: "Authentication service unavailable." }, { status: 503 }); } }
