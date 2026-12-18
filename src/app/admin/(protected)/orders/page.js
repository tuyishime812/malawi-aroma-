"use client";

import { useEffect, useMemo, useState } from "react";
import { fmtMWK, fmtDate } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const PAYMENT_OPTIONS = [
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

function StatusPill({ value }) {
  const labels = { pending: "Pending", confirmed: "Confirmed", processing: "Processing", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
  return <span className={`pill ${value}`}>{labels[value] || value}</span>;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [expanded, setExpanded] = useState(null);
  const [saving, setSaving] = useState({});

  async function load() {
    try {
      setLoading(true);
      const [oRes, sRes] = await Promise.all([
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/admin/staff", { cache: "no-store" }),
      ]);
      const oJson = await oRes.json();
      const sJson = await sRes.json();
      if (!oRes.ok) throw new Error(oJson.error || "Failed to load orders");
      if (!sRes.ok) throw new Error(sJson.error || "Failed to load staff");
      setOrders(oJson.orders || []);
      setStaff(sJson.staff || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function patchOrder(id, patch) {
    setSaving((s) => ({ ...s, [id]: true }));
    setNotice("");
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      setOrders((prev) => prev.map((o) => (o.id === id ? json.order : o)));
      setNotice(`Order ${json.order.ref} updated.`);
      window.clearTimeout(patchOrder._t);
      patchOrder._t = window.setTimeout(() => setNotice(""), 2200);
    } catch (err) {
      setError(err.message || "Update failed");
    } finally {
      setSaving((s) => ({ ...s, [id]: false }));
    }
  }

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (filter !== "all" && o.status !== filter) return false;
      if (q.trim()) {
        const s = q.toLowerCase();
        const hay = `${o.ref} ${o.customer?.name} ${o.customer?.phone} ${o.customer?.city} ${o.items.map((i) => i.name).join(" ")}`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
  }, [orders, filter, q]);

  const counts = useMemo(() => {
    const c = { all: orders.length, pending: 0, confirmed: 0, processing: 0, out_for_delivery: 0, delivered: 0, cancelled: 0 };
    for (const o of orders) c[o.status] = (c[o.status] || 0) + 1;
    return c;
  }, [orders]);

  return (
    <div>
      <div className="admin-top">
        <div>
          <h1>Orders</h1>
          <p>Review orders, confirm them, assign delivery staff and track progress.</p>
        </div>
        <button className="btn small ghost" onClick={load} type="button">{loading ? "Refreshing..." : "Refresh"}</button>
      </div>

      {error ? <div className="form-error">{error}</div> : null}
      {notice ? <div className="form-success">{notice}</div> : null}

      <div className="table-wrap" style={{ marginBottom: 20 }}>
        <div className="table-head">
          <div className="filters">
            <select className="filter-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="all">All orders ({counts.all})</option>
              <option value="pending">Pending ({counts.pending})</option>
              <option value="confirmed">Confirmed ({counts.confirmed})</option>
              <option value="processing">Processing ({counts.processing})</option>
              <option value="out_for_delivery">Out for delivery ({counts.out_for_delivery})</option>
              <option value="delivered">Delivered ({counts.delivered})</option>
              <option value="cancelled">Cancelled ({counts.cancelled})</option>
            </select>
            <input
              className="filter-select"
              style={{ minWidth: 240 }}
              placeholder="Search order, customer, phone..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div style={{ color: "var(--mute)", fontSize: 13 }}>{filtered.length} shown</div>
        </div>

        <div className="table-scroll">
          <table style={{ minWidth: 980 }}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Delivery staff</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan="8" className="table-empty">{loading ? "Loading orders..." : "No orders found."}</td></tr>
              ) : filtered.map((o) => (
                <tr key={o.id}>
                  <td>
                    <div className="td-main">{o.ref}</div>
                    <div className="td-sub">{fmtDate(o.createdAt)}</div>
                    <div className="td-sub" style={{ marginTop: 4 }}>
                      <span className={`pill ${o.paymentStatus}`}>{o.paymentStatus}</span>
                    </div>
                  </td>
                  <td>
                    <div className="td-main">{o.customer?.name}</div>
                    <div className="td-sub">{o.customer?.phone}</div>
                    <div className="td-sub">{o.customer?.city}{o.customer?.address ? `, ${o.customer.address}` : ""}</div>
                  </td>
                  <td>
                    <div className="td-main">{o.items.map((i) => i.name).join(", ")}</div>
                    <div className="td-sub">{o.items.map((i) => `${i.qty} x ${fmtMWK(i.price)}`).join(" · ")}</div>
                    {o.notes ? <div className="td-sub" style={{ marginTop: 4, color: "#8a5a00" }}>Note: {o.notes}</div> : null}
                  </td>
                  <td className="td-main" style={{ whiteSpace: "nowrap" }}>{fmtMWK(o.total)}</td>
                  <td>
                    <select
                      className="inline-select"
                      value={o.paymentStatus}
                      onChange={(e) => patchOrder(o.id, { paymentStatus: e.target.value })}
                      disabled={!!saving[o.id]}
                    >
                      {PAYMENT_OPTIONS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                    </select>
                    <div className="td-sub" style={{ marginTop: 6, textTransform: "capitalize" }}>{o.paymentMethod?.replace(/_/g, " ")}</div>
                  </td>
                  <td>
                    <select
                      className="inline-select"
                      value={o.status}
                      onChange={(e) => patchOrder(o.id, { status: e.target.value })}
                      disabled={!!saving[o.id]}
                    >
                      {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                    <div style={{ marginTop: 6 }}><StatusPill value={o.status} /></div>
                  </td>
                  <td>
                    <select
                      className="inline-select"
                      value={o.deliveryStaffId || ""}
                      onChange={(e) => patchOrder(o.id, { deliveryStaffId: e.target.value || null })}
                      disabled={!!saving[o.id]}
                    >
                      <option value="">Unassigned</option>
                      {staff.filter((s) => s.active).map((s) => (
                        <option key={s.id} value={s.id}>{s.name} ({s.role})</option>
                      ))}
                    </select>
                    {o.deliveryStaffId && !staff.find((s) => s.id === o.deliveryStaffId) ? (
                      <div className="td-sub" style={{ marginTop: 6 }}>Assigned staff not found</div>
                    ) : null}
                  </td>
                  <td>
                    <div className="action-row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                      {o.status === "pending" ? (
                        <button className="btn small" type="button" disabled={!!saving[o.id]} onClick={() => patchOrder(o.id, { status: "confirmed" })}>
                          Confirm
                        </button>
                      ) : null}
                      {o.status === "confirmed" ? (
                        <button className="btn small ghost" type="button" disabled={!!saving[o.id]} onClick={() => patchOrder(o.id, { status: "processing" })}>
                          Mark processing
                        </button>
                      ) : null}
                      {o.status === "processing" ? (
                        <button className="btn small ghost" type="button" disabled={!!saving[o.id]} onClick={() => patchOrder(o.id, { status: "out_for_delivery" })}>
                          Out for delivery
                        </button>
                      ) : null}
                      {o.status === "out_for_delivery" ? (
                        <button className="btn small" style={{ background: "#1f8a5b" }} type="button" disabled={!!saving[o.id]} onClick={() => patchOrder(o.id, { status: "delivered", paymentStatus: o.paymentMethod === "cash_on_delivery" ? "paid" : o.paymentStatus })}>
                          Mark delivered
                        </button>
                      ) : null}
                      <button className="link-btn" type="button" onClick={() => setExpanded(expanded === o.id ? null : o.id)}>
                        {expanded === o.id ? "Hide details" : "View details"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {expanded && (() => {
        const o = orders.find((x) => x.id === expanded);
        if (!o) return null;
        const assigned = staff.find((s) => s.id === o.deliveryStaffId);
        return (
          <div className="panel-card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 14 }}>
              <div>
                <h2 style={{ marginBottom: 4 }}>Order {o.ref}</h2>
                <div style={{ color: "var(--mute)", fontSize: 14 }}>Created {fmtDate(o.createdAt)} · Updated {fmtDate(o.updatedAt)}</div>
              </div>
              <StatusPill value={o.status} />
            </div>
            <div className="order-meta" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
              <div><span>Customer</span><b>{o.customer?.name}</b><div style={{ color: "var(--mute)", fontSize: 14 }}>{o.customer?.phone}</div><div style={{ color: "var(--mute)", fontSize: 14 }}>{o.customer?.email || "No email"}</div></div>
              <div><span>Delivery address</span><b>{o.customer?.city}</b><div style={{ color: "var(--mute)", fontSize: 14 }}>{o.customer?.address}</div></div>
              <div><span>Payment</span><b style={{ textTransform: "capitalize" }}>{o.paymentMethod?.replace(/_/g, " ")}</b><div style={{ color: "var(--mute)", fontSize: 14 }}>Status: {o.paymentStatus}</div><div style={{ color: "var(--mute)", fontSize: 14 }}>{o.txRef ? `Tx: ${o.txRef}` : ""}</div></div>
              <div><span>Delivery staff</span><b>{assigned ? assigned.name : "Unassigned"}</b><div style={{ color: "var(--mute)", fontSize: 14 }}>{assigned ? `${assigned.role} · ${assigned.phone}` : "Assign a staff member from the table"}</div></div>
            </div>
            <div style={{ marginTop: 18, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
              <b style={{ display: "block", marginBottom: 10 }}>Items</b>
              {o.items.map((it, idx) => (
                <div key={idx} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f0e7de", gap: 12 }}>
                  <span>{it.name} <span style={{ color: "var(--mute)" }}>x{it.qty}</span></span>
                  <b>{fmtMWK(it.price * it.qty)}</b>
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", padding: "12px 0 0", fontWeight: 700 }}>
                <span>Total</span><span>{fmtMWK(o.total)}</span>
              </div>
              {o.notes ? <p style={{ marginTop: 14, color: "var(--mute)" }}><b style={{ color: "var(--ink)" }}>Note:</b> {o.notes}</p> : null}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
