"use client";

import { useEffect, useMemo, useState } from "react";
import { fmtMWK, fmtDate } from "@/lib/format";

const DELIVERY_STATUSES = ["confirmed", "processing", "out_for_delivery", "delivered"];

export default function AdminDeliveriesPage() {
  const [orders, setOrders] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
      setError(err.message || "Failed to load deliveries");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function patchOrder(id, patch) {
    setSaving((s) => ({ ...s, [id]: true }));
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      setOrders((prev) => prev.map((o) => (o.id === id ? json.order : o)));
    } catch (err) {
      setError(err.message || "Update failed");
    } finally {
      setSaving((s) => ({ ...s, [id]: false }));
    }
  }

  const deliveryOrders = useMemo(
    () => orders.filter((o) => DELIVERY_STATUSES.includes(o.status) || (o.status === "pending" && o.paymentStatus === "paid")),
    [orders]
  );

  const byStaff = useMemo(() => {
    const map = new Map();
    for (const s of staff) map.set(s.id, { staff: s, orders: [] });
    map.set("unassigned", { staff: { id: "unassigned", name: "Unassigned", role: "", phone: "" }, orders: [] });
    for (const o of deliveryOrders) {
      const key = o.deliveryStaffId && map.has(o.deliveryStaffId) ? o.deliveryStaffId : "unassigned";
      map.get(key).orders.push(o);
    }
    return Array.from(map.values()).filter((g) => g.staff.id !== "unassigned" || g.orders.length > 0);
  }, [deliveryOrders, staff]);

  const outCount = deliveryOrders.filter((o) => o.status === "out_for_delivery").length;
  const unassignedCount = deliveryOrders.filter((o) => !o.deliveryStaffId && o.status !== "delivered").length;

  return (
    <div>
      <div className="admin-top">
        <div>
          <h1>Deliveries</h1>
          <p>Track delivery progress and see which staff member is handling each order.</p>
        </div>
        <button className="btn small ghost" onClick={load} type="button">{loading ? "Refreshing..." : "Refresh"}</button>
      </div>

      {error ? <div className="form-error">{error}</div> : null}

      <div className="kpis">
        <div className="kpi">
          <span>Active delivery orders</span>
          <strong>{deliveryOrders.filter((o) => o.status !== "delivered").length}</strong>
          <em>Confirmed / processing / out for delivery</em>
        </div>
        <div className="kpi gold">
          <span>Out for delivery</span>
          <strong>{outCount}</strong>
          <em>Currently on the road</em>
        </div>
        <div className="kpi green">
          <span>Delivered</span>
          <strong>{deliveryOrders.filter((o) => o.status === "delivered").length}</strong>
          <em>Completed deliveries</em>
        </div>
        <div className="kpi rose">
          <span>Unassigned</span>
          <strong>{unassignedCount}</strong>
          <em>Need a delivery person</em>
        </div>
      </div>

      <div className="table-wrap" style={{ marginBottom: 24 }}>
        <div className="table-head">
          <h2>Delivery board</h2>
          <span style={{ color: "var(--mute)", fontSize: 13 }}>{deliveryOrders.length} orders</span>
        </div>
        <div className="table-scroll">
          <table style={{ minWidth: 980 }}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Address</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Assigned to</th>
                <th>Delivery status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {deliveryOrders.length === 0 ? (
                <tr><td colSpan="8" className="table-empty">{loading ? "Loading..." : "No delivery orders yet. Confirm an order to see it here."}</td></tr>
              ) : deliveryOrders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <div className="td-main">{o.ref}</div>
                    <div className="td-sub">{fmtDate(o.createdAt)}</div>
                  </td>
                  <td>
                    <div className="td-main">{o.customer?.name}</div>
                    <div className="td-sub">{o.customer?.phone}</div>
                  </td>
                  <td>
                    <div className="td-main">{o.customer?.city}</div>
                    <div className="td-sub">{o.customer?.address}</div>
                  </td>
                  <td className="td-main" style={{ whiteSpace: "nowrap" }}>{fmtMWK(o.total)}</td>
                  <td>
                    <span className={`pill ${o.paymentStatus}`}>{o.paymentStatus}</span>
                    <div className="td-sub" style={{ marginTop: 6, textTransform: "capitalize" }}>{o.paymentMethod?.replace(/_/g, " ")}</div>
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
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <span className={`pill ${o.status}`}>{o.status.replace(/_/g, " ")}</span>
                  </td>
                  <td>
                    <div className="action-row" style={{ flexDirection: "column", alignItems: "flex-start" }}>
                      {o.status === "confirmed" && (
                        <button className="btn small ghost" type="button" disabled={!!saving[o.id]} onClick={() => patchOrder(o.id, { status: "processing" })}>Start processing</button>
                      )}
                      {o.status === "processing" && (
                        <button className="btn small" type="button" disabled={!!saving[o.id]} onClick={() => patchOrder(o.id, { status: "out_for_delivery" })}>Send out</button>
                      )}
                      {o.status === "out_for_delivery" && (
                        <button className="btn small" style={{ background: "#1f8a5b" }} type="button" disabled={!!saving[o.id]} onClick={() => patchOrder(o.id, { status: "delivered", paymentStatus: o.paymentMethod === "cash_on_delivery" ? "paid" : o.paymentStatus })}>Mark delivered</button>
                      )}
                      {o.status === "delivered" && <span style={{ color: "var(--mute)", fontSize: 13 }}>Completed</span>}
                      {o.status === "pending" && <span style={{ color: "var(--mute)", fontSize: 13 }}>Confirm order first</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="table-wrap">
        <div className="table-head">
          <h2>Workload by staff</h2>
        </div>
        <div style={{ padding: 20 }}>
          <div className="staff-grid">
            {byStaff.map(({ staff: s, orders: sos }) => (
              <div className="staff-card" key={s.id}>
                <h3>{s.name}</h3>
                <div className="meta">{s.id === "unassigned" ? "Orders needing assignment" : `${s.role} · ${s.phone || "No phone"}`}</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                  <span className="pill pending">{sos.filter((o) => o.status !== "delivered").length} active</span>
                  <span className="pill delivered">{sos.filter((o) => o.status === "delivered").length} delivered</span>
                </div>
                {sos.length === 0 ? (
                  <div style={{ color: "var(--mute)", fontSize: 14 }}>No assigned deliveries.</div>
                ) : (
                  sos.slice(0, 5).map((o) => (
                    <div key={o.id} style={{ fontSize: 13, padding: "8px 0", borderTop: "1px solid var(--line)", display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <span><b>{o.ref}</b> · {o.customer?.city}</span>
                      <span style={{ color: "var(--mute)", textTransform: "capitalize" }}>{o.status.replace(/_/g, " ")}</span>
                    </div>
                  ))
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
