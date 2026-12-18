import { NextResponse } from "next/server";
import { createOrder, listOrders, listProducts } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const orders = await listOrders();
  return NextResponse.json({ orders });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const customer = body.customer || {};
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customer.name || !customer.phone || !customer.address || !customer.city) {
      return NextResponse.json({ error: "Missing required customer details." }, { status: 400 });
    }
    if (items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    // Validate items against product catalog (server-side price truth)
    const products = await listProducts();
    const normalized = [];
    for (const it of items) {
      const product = products.find((p) => String(p.id) === String(it.id));
      if (!product) return NextResponse.json({ error: `Invalid product: ${it.id}` }, { status: 400 });
      const qty = Math.max(1, Math.min(20, Number(it.qty) || 1));
      normalized.push({ id: product.id, name: product.name, price: Number(product.price), qty });
    }

    const order = await createOrder({
      customer,
      items: normalized,
      paymentMethod: body.paymentMethod,
      notes: body.notes,
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create order." }, { status: 500 });
  }
}
