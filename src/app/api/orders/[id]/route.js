import { NextResponse } from "next/server";
import { getOrder, updateOrder, listStaff } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET(_request, { params }) {
  const order = await getOrder(params.id);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  // Public-safe view (no secrets). This is ok for order tracking.
  return NextResponse.json({ order });
}

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  try {
    const body = await request.json();
    const patch = {};

    const allowedStatus = ["pending", "confirmed", "processing", "out_for_delivery", "delivered", "cancelled"];
    const allowedPayment = ["unpaid", "paid", "failed", "refunded"];

    if (body.status !== undefined) {
      if (!allowedStatus.includes(body.status)) {
        return NextResponse.json({ error: "Invalid status" }, { status: 400 });
      }
      patch.status = body.status;
      // if delivered and COD, mark paid automatically when confirming delivery? don't surprise; admin can set.
    }
    if (body.paymentStatus !== undefined) {
      if (!allowedPayment.includes(body.paymentStatus)) {
        return NextResponse.json({ error: "Invalid payment status" }, { status: 400 });
      }
      patch.paymentStatus = body.paymentStatus;
    }
    if (body.deliveryStaffId !== undefined) {
      if (body.deliveryStaffId === null || body.deliveryStaffId === "") {
        patch.deliveryStaffId = null;
      } else {
        const staff = await listStaff();
        const exists = staff.find((s) => s.id === body.deliveryStaffId);
        if (!exists) return NextResponse.json({ error: "Delivery staff not found" }, { status: 400 });
        patch.deliveryStaffId = body.deliveryStaffId;
      }
    }
    if (body.notes !== undefined) {
      patch.notes = String(body.notes).slice(0, 500);
    }

    // Convenient auto-rule: when marking delivered for COD, if unpaid -> keep as is; admin controls money.
    // But when confirming an order, keep status consistent.
    const updated = await updateOrder(params.id, patch);
    if (!updated) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json({ order: updated });
  } catch (err) {
    console.error("Update order error:", err);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
