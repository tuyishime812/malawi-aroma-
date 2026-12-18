import { NextResponse } from "next/server";
import { getOrder, updateOrder } from "@/lib/db";
import { verifyPaychanguPayment, isPaychanguConfigured } from "@/lib/paychangu";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("order_id");
  const txRef = searchParams.get("tx_ref");
  const statusParam = (searchParams.get("status") || "").toLowerCase();

  if (!orderId) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const order = await getOrder(orderId);
  if (!order) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const refToVerify = txRef || order.txRef;
  let outcome = "pending";

  try {
    if (isPaychanguConfigured() && refToVerify) {
      const result = await verifyPaychanguPayment(refToVerify);
      if (result.ok) {
        await updateOrder(order.id, {
          paymentStatus: "paid",
          status: order.status === "pending" ? "confirmed" : order.status,
          paymentRef: result.raw?.data?.reference || result.raw?.data?.tx_ref || refToVerify,
          txRef: refToVerify,
        });
        outcome = "success";
      } else {
        const st = String(result.paymentStatus || "").toLowerCase();
        if (st === "failed" || st === "cancelled") {
          await updateOrder(order.id, { paymentStatus: "failed", txRef: refToVerify });
          outcome = "failed";
        } else {
          outcome = "pending";
        }
      }
    } else {
      // Fallback: trust the status param only if it explicitly says success (not ideal, but useful in dev)
      // In production without verify configured, keep as pending.
      if (statusParam === "success" || statusParam === "successful") outcome = "pending";
      else if (statusParam === "failed" || statusParam === "cancelled") outcome = "failed";
    }
  } catch (err) {
    console.error("PayChangu verify error:", err);
    outcome = "pending";
  }

  const dest = new URL(`/order/${order.id}`, request.url);
  dest.searchParams.set("payment", outcome);
  if (outcome === "success") {
    dest.searchParams.set("whatsapp", "1");
  }
  return NextResponse.redirect(dest);
}
