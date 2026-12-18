import { NextResponse } from "next/server";
import { readDB, writeDB } from "@/lib/db";
import { verifyPaychanguPayment, isPaychanguConfigured } from "@/lib/paychangu";

export async function POST(request) {
  try {
    const payload = await request.json().catch(() => ({}));

    // PayChangu webhook payloads can vary. Common fields: tx_ref, status, reference, meta
    const txRef = payload?.tx_ref || payload?.data?.tx_ref || payload?.reference || payload?.data?.reference;
    const status = String(payload?.status || payload?.data?.status || "").toLowerCase();

    if (!txRef) {
      return NextResponse.json({ received: true, ignored: "no tx_ref" });
    }

    // Find the order by txRef
    const db = await readDB();
    const idx = db.orders.findIndex((o) => o.txRef === txRef || o.paymentRef === txRef || o.ref === txRef);
    if (idx === -1) {
      return NextResponse.json({ received: true, ignored: "order not found" });
    }

    const order = db.orders[idx];

    // Prefer server-side verification for truth
    let paid = status === "success" || status === "successful";
    let failed = status === "failed" || status === "cancelled";

    if (isPaychanguConfigured()) {
      try {
        const result = await verifyPaychanguPayment(txRef);
        paid = result.ok;
        const st = String(result.paymentStatus || "").toLowerCase();
        failed = !paid && (st === "failed" || st === "cancelled");
        if (paid) {
          order.paymentRef = result.raw?.data?.reference || order.paymentRef || txRef;
        }
      } catch (e) {
        // fall back to payload status
      }
    }

    if (paid) {
      order.paymentStatus = "paid";
      if (order.status === "pending") order.status = "confirmed";
    } else if (failed) {
      order.paymentStatus = "failed";
    }
    order.txRef = txRef;
    order.updatedAt = new Date().toISOString();
    db.orders[idx] = order;
    await writeDB(db);

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("PayChangu webhook error:", err);
    return NextResponse.json({ error: "Webhook handling failed" }, { status: 500 });
  }
}
