import { NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/db";
import { initiatePaychanguPayment, isPaychanguConfigured } from "@/lib/paychangu";

function getBaseUrl(request) {
  const env = process.env.NEXT_PUBLIC_BASE_URL;
  if (env) return env.replace(/\/$/, "");
  const proto = request.headers.get("x-forwarded-proto") || "http";
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "localhost:3000";
  return `${proto}://${host}`;
}

export async function POST(request) {
  try {
    const { orderId } = await request.json();
    if (!orderId) return NextResponse.json({ error: "orderId is required" }, { status: 400 });

    const order = await getOrder(orderId);
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    if (order.paymentStatus === "paid") {
      return NextResponse.json({ error: "This order is already paid." }, { status: 400 });
    }
    if (order.paymentMethod !== "paychangu") {
      return NextResponse.json({ error: "This order is not set for PayChangu payment." }, { status: 400 });
    }

    if (!isPaychanguConfigured()) {
      return NextResponse.json({
        error: "PayChangu is not configured yet. Add PAYCHANGU_SECRET_KEY in .env.local (see .env.example), or choose Cash on Delivery.",
      }, { status: 400 });
    }

    const base = getBaseUrl(request);
    const txRef = order.txRef || `${order.ref}-${Date.now()}`;
    const nameParts = (order.customer.name || "Customer").trim().split(/\s+/);
    const firstName = nameParts[0] || "Customer";
    const lastName = nameParts.slice(1).join(" ") || "Aroma";

    const callbackUrl = `${base}/api/payments/paychangu/webhook`;
    const returnUrl = `${base}/api/payments/paychangu/verify?order_id=${encodeURIComponent(order.id)}&tx_ref=${encodeURIComponent(txRef)}`;

    const { checkoutUrl, raw } = await initiatePaychanguPayment({
      amount: order.total,
      email: order.customer.email,
      firstName,
      lastName,
      txRef,
      callbackUrl,
      returnUrl,
      description: `Order ${order.ref} - Aroma Malawi Perfumes`,
    });

    await updateOrder(order.id, {
      txRef,
      paymentRef: raw?.data?.data?.tx_ref || raw?.data?.tx_ref || txRef,
    });

    return NextResponse.json({ checkoutUrl, txRef });
  } catch (err) {
    console.error("PayChangu initiate error:", err);
    return NextResponse.json({ error: err.message || "Failed to initiate PayChangu payment." }, { status: 500 });
  }
}
