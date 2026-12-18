import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listOrders, listStaff } from "@/lib/db";

function isPaid(order) {
  return order.paymentStatus === "paid";
}

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;

  const [orders, staff] = await Promise.all([listOrders(), listStaff()]);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const paidOrders = orders.filter(isPaid);
  const totalRevenue = paidOrders.reduce((s, o) => s + Number(o.total || 0), 0);
  const todayRevenue = paidOrders
    .filter((o) => new Date(o.createdAt) >= startOfToday)
    .reduce((s, o) => s + Number(o.total || 0), 0);

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const confirmedOrders = orders.filter((o) => o.status === "confirmed").length;
  const outForDelivery = orders.filter((o) => o.status === "out_for_delivery").length;
  const delivered = orders.filter((o) => o.status === "delivered").length;
  const cancelled = orders.filter((o) => o.status === "cancelled").length;

  // revenue last 7 days
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(startOfToday);
    d.setDate(d.getDate() - i);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const label = d.toLocaleDateString("en-GB", { weekday: "short" });
    const value = paidOrders
      .filter((o) => {
        const t = new Date(o.createdAt);
        return t >= d && t < next;
      })
      .reduce((s, o) => s + Number(o.total || 0), 0);
    days.push({ label, value });
  }

  // totals by payment method (all paid)
  const byPayment = {
    paychangu: paidOrders.filter((o) => o.paymentMethod === "paychangu").reduce((s, o) => s + o.total, 0),
    cash_on_delivery: paidOrders.filter((o) => o.paymentMethod === "cash_on_delivery").reduce((s, o) => s + o.total, 0),
  };

  // top products
  const productMap = new Map();
  for (const o of orders.filter((o) => o.status !== "cancelled")) {
    for (const it of o.items) {
      const k = it.name;
      const prev = productMap.get(k) || { name: k, qty: 0, revenue: 0 };
      prev.qty += Number(it.qty || 0);
      prev.revenue += Number(it.qty || 0) * Number(it.price || 0);
      productMap.set(k, prev);
    }
  }
  const topProducts = Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  const recentOrders = orders.slice(0, 8);

  return NextResponse.json({
    stats: {
      totalRevenue,
      todayRevenue,
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      pendingOrders,
      confirmedOrders,
      outForDelivery,
      delivered,
      cancelled,
      activeStaff: staff.filter((s) => s.active).length,
      averageOrder: paidOrders.length ? Math.round(totalRevenue / paidOrders.length) : 0,
    },
    days,
    byPayment,
    topProducts,
    recentOrders,
    staff,
  });
}
