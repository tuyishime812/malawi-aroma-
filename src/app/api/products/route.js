import { NextResponse } from "next/server";
import { listProducts, createProduct } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const products = await listProducts();
  return NextResponse.json({ products });
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    const body = await request.json();
    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    }
    const product = await createProduct(body);
    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
