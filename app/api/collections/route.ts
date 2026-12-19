import { NextResponse } from "next/server"; import { connectDB } from "@/lib/db"; import { Collection } from "@/models";
export async function GET() { await connectDB(); return NextResponse.json(await Collection.find({ active: true }).populate("products").sort({ name: 1 }).lean()); }
