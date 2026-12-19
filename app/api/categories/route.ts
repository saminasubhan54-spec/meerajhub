import { NextResponse } from "next/server"; import { connectDB } from "@/lib/db"; import { Category } from "@/models";
export async function GET() { await connectDB(); return NextResponse.json(await Category.find({ active: true }).sort({ name: 1 }).lean()); }
