"use client";

import { useEffect, useMemo, useState } from "react";
import { fmtMWK, fmtDate } from "@/lib/format";

export default function AdminFinancePage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [method, setMethod] = useState("all");
  const [payStatus, setPayStatus] = useState("all");

  async function load() {
    try {
      setLoading(true);
      const res = await fetch("/api/orders", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load orders");
      setOrders(json.orders || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load finance data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== "cancelled");
    const paid = active.filter((o) => o.paymentStatus === "paid");
    const unpaid = active.filter((o) => o.paymentStatus === "unpaid");
    const sum = (arr) => arr.reduce((s, o) => s + Number(o.total || 0), 0);

    const paidPaychangu = paid.filter((o) => o.paymentMethod === "paychangu");
    const paidCod = paid.filter((o) => o.paymentMethod === "cash_on_delivery");
    const pendingPaychangu = unpaid.filter((o) => o.paymentMethod === "paychangu");
    const pendingCod = unpaid.filter((o) => o.paymentMethod === "cash_on_delivery");

    return {
      totalRevenue: sum(paid),
      outstanding: sum(unpaid),
      paidCount: paid.length,
      unpaidCount: unpaid.length,
      paychanguReceived: sum(paidPaychangu),
      codReceived: sum(paidCod),
      paychanguPending: sum(pendingPaychangu),
      codPending: sum(pendingCod),
      refunded: sum(orders.filter((o) => o.paymentStatus === "refunded")),
    };
  }, [orders]);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (method !== "all" && o.paymentMethod !== method) return false;
      if (payStatus !== "all" && o.paymentStatus !== payStatus) return false;
      return true;
    });
  }, [orders, method, payStatus]);

  const filteredTotal = filtered.reduce((s, o) => s + Number(o.total || 0), 0);

  return (
    <div>
      <div className="admin-top">
        <div>
          <h1>Finance</h1>
          <p>See money made, outstanding payments, and payment method breakdown.</p>
        </div>
        <button className="btn small ghost" onClick={load} type="button">{loading ? "Refreshing..." : "Refresh"}</button>
      </div>

      {error ? <div className="form-error">{error}</div> : null}

      <div className="kpis">
        <div className="kpi gold">
          <span>Total money made (paid)</span>
          <strong>{fmtMWK(stats.totalRevenue)}</strong>
          <em>{stats.paidCount} paid order{stats.paidCount === 1 ? "" : "s"}</em>
        </div>
        <div className="kpi rose">
          <span>Outstanding (unpaid)</span>
          <strong>{fmtMWK(stats.outstanding)}</strong>
          <em>{stats.unpaidCount} unpaid active order{stats.unpaidCount === 1 ? "" : "s"}</em>
        </div>
        <div className="kpi">
          <span>PayChangu received</span>
          <strong>{fmtMWK(stats.paychanguReceived)}</strong>
          <em>Pending: {fmtMWK(stats.paychanguPending)}</em>
        </div>
        <div className="kpi green">
          <span>Cash on delivery received</span>
          <strong>{fmtMWK(stats.codReceived)}</strong>
          <em>Pending: {fmtMWK(stats.codPending)}</em>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-head">
          <div>
            <h2>Transactions</h2>
            <div style={{ color: "var(--mute)", fontSize: 13, marginTop: 4 }}>
              Showing {filtered.length} orders · Total {fmtMWK(filteredTotal)}
            </div>
          </div>
          <div className="filters">
            <select className="filter-select" value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="all">All methods</option>
              <option value="paychangu">PayChangu</option>
              <option value="cash_on_delivery">Cash on delivery</option>
            </select>
            <select className="filter-select" value={payStatus} onChange={(e) => setPayStatus(e.target.value)}>
              <option value="all">All payment statuses</option>
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
        <div className="table-scroll">
          <table style={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Order</th>
                <th>Customer</th>
                <th>Method</th>
                <th>Order status</th>
                <th>Payment</th>
                <th style={{ textAlign: "right" }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="7" className="table-empty">{loading ? "Loading..." : "No orders match these filters."}</td></tr>
              ) : filtered.map((o) => (
                <tr key={o.id}>
                  <td style={{ whiteSpace: "nowrap", color: "var(--mute)" }}>{fmtDate(o.createdAt)}</td>
                  <td>
                    <div className="td-main">{o.ref}</div>
                    <div className="td-sub">{o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</div>
                  </td>
                  <td>
                    <div className="td-main">{o.customer?.name}</div>
                    <div className="td-sub">{o.customer?.city}</div>
                  </td>
                  <td style={{ textTransform: "capitalize" }}>{o.paymentMethod?.replace(/_/g, " ")}</td>
                  <td><span className={`pill ${o.status}`}>{o.status.replace(/_/g, " ")}</span></td>
                  <td><span className={`pill ${o.paymentStatus}`}>{o.paymentStatus}</span></td>
                  <td style={{ textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>{fmtMWK(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p style={{ marginTop: 14, color: "var(--mute)", fontSize: 13 }}>
        Note: "Money made" counts orders with payment status <b>Paid</b> (excluding cancelled orders). Mark cash-on-delivery orders as paid when you receive the money.
      </p>
    </div>
  );
}
