"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fmtMWK, fmtDate } from "@/lib/format";

function StatusPill({ value }) {
  const labels = { pending: "Pending", confirmed: "Confirmed", processing: "Processing", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
  return <span className={`pill ${value}`}>{labels[value] || value}</span>;
}

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load stats");
      setData(json);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  const stats = data?.stats;
  const days = data?.days || [];
  const maxDay = Math.max(1, ...days.map((d) => d.value));
  const topProducts = data?.topProducts || [];
  const maxTop = Math.max(1, ...topProducts.map((p) => p.revenue));
  const recent = data?.recentOrders || [];

  return (
    <div>
      <div className="admin-top">
        <div>
          <h1>Overview</h1>
          <p>Track sales, orders and performance for Aroma Malawi Perfumes.</p>
        </div>
        <button className="btn small ghost" onClick={load} type="button">{loading ? "Refreshing..." : "Refresh"}</button>
      </div>

      {error ? <div className="form-error">{error}</div> : null}

      <div className="kpis">
        <div className="kpi gold">
          <span>Total revenue (paid)</span>
          <strong>{fmtMWK(stats?.totalRevenue || 0)}</strong>
          <em>Money received from paid orders</em>
        </div>
        <div className="kpi green">
          <span>Today's revenue</span>
          <strong>{fmtMWK(stats?.todayRevenue || 0)}</strong>
          <em>Paid orders created today</em>
        </div>
        <div className="kpi">
          <span>Total orders</span>
          <strong>{stats?.totalOrders || 0}</strong>
          <em>{stats?.pendingOrders || 0} pending confirmation</em>
        </div>
        <div className="kpi rose">
          <span>Average order value</span>
          <strong>{fmtMWK(stats?.averageOrder || 0)}</strong>
          <em>Based on paid orders</em>
        </div>
      </div>

      <div className="kpis">
        <div className="kpi">
          <span>Pending</span>
          <strong>{stats?.pendingOrders || 0}</strong>
          <em>Need review / confirmation</em>
        </div>
        <div className="kpi">
          <span>Confirmed</span>
          <strong>{stats?.confirmedOrders || 0}</strong>
          <em>Confirmed, awaiting dispatch</em>
        </div>
        <div className="kpi">
          <span>Out for delivery</span>
          <strong>{stats?.outForDelivery || 0}</strong>
          <em>Currently with delivery staff</em>
        </div>
        <div className="kpi green">
          <span>Delivered</span>
          <strong>{stats?.delivered || 0}</strong>
          <em>Completed orders</em>
        </div>
      </div>

      <div className="admin-grid">
        <div className="table-wrap">
          <div className="table-head">
            <h2>Revenue (last 7 days)</h2>
            <span style={{ color: "var(--mute)", fontSize: 13 }}>Paid orders only</span>
          </div>
          <div style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 220, borderBottom: "1px solid var(--line)", paddingBottom: 0 }}>
              {days.map((d) => {
                const h = Math.max(4, Math.round((d.value / maxDay) * 180));
                return (
                  <div key={d.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, height: "100%", justifyContent: "flex-end" }}>
                    <div style={{ fontSize: 11, color: "var(--mute)", textAlign: "center" }}>{d.value > 0 ? fmtMWK(d.value).replace("MWK ", "") : ""}</div>
                    <div style={{ width: "100%", maxWidth: 56, height: h, background: "linear-gradient(180deg, #1a8a96, var(--lake))", borderRadius: "8px 8px 0 0", minHeight: 4 }} title={`${d.label}: ${fmtMWK(d.value)}`} />
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 8 }}>
              {days.map((d) => (
                <div key={d.label} style={{ flex: 1, textAlign: "center", fontSize: 12, color: "var(--mute)" }}>{d.label}</div>
              ))}
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <div className="table-head">
            <h2>Payment breakdown</h2>
          </div>
          <div style={{ padding: 20 }}>
            <div style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
                <span>PayChangu</span>
                <b>{fmtMWK(data?.byPayment?.paychangu || 0)}</b>
              </div>
              <div style={{ height: 10, background: "#efe6dc", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${stats?.totalRevenue ? ((data?.byPayment?.paychangu || 0) / stats.totalRevenue) * 100 : 0}%`, background: "var(--lake)", borderRadius: 99 }} />
              </div>
            </div>
            <div style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
                <span>Cash on delivery</span>
                <b>{fmtMWK(data?.byPayment?.cash_on_delivery || 0)}</b>
              </div>
              <div style={{ height: 10, background: "#efe6dc", borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${stats?.totalRevenue ? ((data?.byPayment?.cash_on_delivery || 0) / stats.totalRevenue) * 100 : 0}%`, background: "var(--gold)", borderRadius: 99 }} />
              </div>
            </div>
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: 14, marginTop: 8, fontSize: 14, color: "var(--mute)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span>Paid orders</span><b style={{ color: "var(--ink)" }}>{stats?.paidOrders || 0}</b>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span>Active delivery staff</span><b style={{ color: "var(--ink)" }}>{stats?.activeStaff || 0}</b>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Cancelled orders</span><b style={{ color: "var(--ink)" }}>{stats?.cancelled || 0}</b>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="admin-grid">
        <div className="table-wrap">
          <div className="table-head">
            <h2>Recent orders</h2>
            <Link href="/admin/orders" style={{ color: "var(--lake)", fontWeight: 600, fontSize: 14, textDecoration: "none" }}>View all →</Link>
          </div>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {recent.length === 0 ? (
                  <tr><td colSpan="6" className="table-empty">No orders yet.</td></tr>
                ) : recent.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <div className="td-main">{o.ref}</div>
                      <div className="td-sub">{o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</div>
                    </td>
                    <td>
                      <div className="td-main">{o.customer?.name}</div>
                      <div className="td-sub">{o.customer?.city}</div>
                    </td>
                    <td className="td-main">{fmtMWK(o.total)}</td>
                    <td><span className={`pill ${o.paymentStatus}`}>{o.paymentStatus}</span></td>
                    <td><StatusPill value={o.status} /></td>
                    <td style={{ color: "var(--mute)", whiteSpace: "nowrap" }}>{fmtDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="table-wrap">
          <div className="table-head">
            <h2>Top products</h2>
          </div>
          <div style={{ padding: 20 }}>
            {topProducts.length === 0 ? (
              <p style={{ color: "var(--mute)", margin: 0 }}>No sales data yet.</p>
            ) : topProducts.map((p) => (
              <div key={p.name} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, fontSize: 14, marginBottom: 6 }}>
                  <span style={{ fontWeight: 500 }}>{p.name}</span>
                  <span style={{ color: "var(--mute)", whiteSpace: "nowrap" }}>{p.qty} sold · {fmtMWK(p.revenue)}</span>
                </div>
                <div style={{ height: 8, background: "#efe6dc", borderRadius: 99, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${(p.revenue / maxTop) * 100}%`, background: "var(--lake)", borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
