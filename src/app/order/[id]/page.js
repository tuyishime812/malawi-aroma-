import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import OrderWhatsAppPrompt from "@/components/OrderWhatsAppPrompt";
import { getOrder, getSettings } from "@/lib/db";
import { fmtMWK, fmtDate } from "@/lib/format";
import { sellerWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

function statusLabel(s) {
  const map = {
    pending: "Pending confirmation",
    confirmed: "Confirmed",
    processing: "Processing",
    out_for_delivery: "Out for delivery",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  return map[s] || s;
}

function paymentLabel(s) {
  const map = { unpaid: "Unpaid", paid: "Paid", failed: "Failed", refunded: "Refunded" };
  return map[s] || s;
}

const STEPS = ["pending", "confirmed", "processing", "out_for_delivery", "delivered"];

export default async function OrderPage({ params, searchParams }) {
  const [order, settings] = await Promise.all([getOrder(params.id), getSettings()]);
  const placed = searchParams?.placed === "1";
  const payment = searchParams?.payment;
  const whatsapp = searchParams?.whatsapp === "1";

  const whatsappUrl = order ? sellerWhatsAppUrl(order, settings?.whatsappNumber) : "#";
  const currentStep = order ? Math.max(0, STEPS.indexOf(order.status)) : 0;

  return (
    <>
      <SiteHeader />
      <main className="container order-page">
        {!order ? (
          <div className="panel-card">
            <h1 style={{ font: "700 36px var(--serif)", margin: "0 0 8px" }}>Order not found</h1>
            <p style={{ color: "var(--mute)" }}>We couldn’t find that order. Please check the link or contact us.</p>
            <Link className="btn" href="/" style={{ marginTop: 16 }}>Back to shop</Link>
          </div>
        ) : (
          <>
            {placed ? (
              <div className="form-success" style={{ marginBottom: 18 }}>
                <b>Order placed successfully.</b> Your order has been received. Please send your order on WhatsApp so we can confirm delivery quickly.
              </div>
            ) : null}
            {payment === "success" ? (
              <div className="form-success" style={{ marginBottom: 18 }}>
                <b>Payment received.</b> Your PayChangu payment was successful. Please send your order on WhatsApp for quick confirmation.
              </div>
            ) : null}
            {payment === "failed" ? (
              <div className="form-error" style={{ marginBottom: 18 }}>
                <b>Payment not completed.</b> Your payment was not successful. Your order is saved — you can contact us on WhatsApp to arrange payment.
              </div>
            ) : null}
            {payment === "pending" ? (
              <div className="form-error" style={{ marginBottom: 18, background: "#fbf3e3", color: "#8a5a00", borderColor: "#f0dea8" }}>
                <b>Payment pending.</b> We’re still waiting for payment confirmation. If you completed payment, refresh this page in a moment.
              </div>
            ) : null}

            <OrderWhatsAppPrompt whatsappUrl={whatsappUrl} shouldAutoOpen={whatsapp} />

            <div className="order-hero">
              <p style={{ color: "var(--lake)", fontWeight: 600, fontSize: 13, letterSpacing: ".06em", textTransform: "uppercase", margin: "0 0 8px" }}>
                Buyer order dashboard
              </p>
              <h1>Your order</h1>
              <div className="ref">Order reference: <b style={{ color: "var(--ink)" }}>{order.ref}</b></div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
                <span className={`pill ${order.status}`}>{statusLabel(order.status)}</span>
                <span className={`pill ${order.paymentStatus}`}>Payment: {paymentLabel(order.paymentStatus)}</span>
              </div>

              {order.status !== "cancelled" ? (
                <div style={{ margin: "10px 0 6px" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0,1fr))", gap: 8 }}>
                    {[
                      ["Pending", "Order received"],
                      ["Confirmed", "Order confirmed"],
                      ["Processing", "Being prepared"],
                      ["Out for delivery", "On the way"],
                      ["Delivered", "Delivered"],
                    ].map(([label, sub], idx) => {
                      const done = idx <= currentStep;
                      return (
                        <div key={label} style={{ minWidth: 0 }}>
                          <div style={{ height: 6, borderRadius: 99, background: done ? "var(--lake)" : "#eadfce", marginBottom: 8 }} />
                          <div style={{ fontSize: 12, fontWeight: 700, color: done ? "var(--ink)" : "var(--mute)" }}>{label}</div>
                          <div style={{ fontSize: 11, color: "var(--mute)" }}>{sub}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="form-error" style={{ marginTop: 10 }}>This order was cancelled. Please contact us on WhatsApp if you need help.</div>
              )}

              <div className="order-meta">
                <div>
                  <span>Customer</span>
                  <b>{order.customer.name}</b>
                  <div style={{ color: "var(--mute)", fontSize: 14 }}>{order.customer.phone}</div>
                </div>
                <div>
                  <span>Delivery to</span>
                  <b>{order.customer.city}</b>
                  <div style={{ color: "var(--mute)", fontSize: 14 }}>{order.customer.address}</div>
                </div>
                <div>
                  <span>Payment method</span>
                  <b>{order.paymentMethod === "paychangu" ? "PayChangu" : "Cash on delivery"}</b>
                  <div style={{ color: "var(--mute)", fontSize: 14 }}>{order.paymentRef ? `Ref: ${order.paymentRef}` : "—"}</div>
                </div>
                <div>
                  <span>Placed</span>
                  <b>{fmtDate(order.createdAt)}</b>
                </div>
              </div>
            </div>

            <div className="panel-card">
              <h2 style={{ marginBottom: 16 }}>Order items</h2>
              <div className="summary-items">
                {order.items.map((item, idx) => (
                  <div className="summary-line" key={idx}>
                    <div>
                      <div style={{ fontWeight: 500 }}>{item.name}</div>
                      <div className="meta">Qty {item.qty} × {fmtMWK(item.price)}</div>
                    </div>
                    <div style={{ fontWeight: 600 }}>{fmtMWK(item.price * item.qty)}</div>
                  </div>
                ))}
              </div>
              <div className="summary-total">
                <span>Total</span>
                <span>{fmtMWK(order.total)}</span>
              </div>
              {order.notes ? (
                <p style={{ marginTop: 16, color: "var(--mute)", fontSize: 14 }}><b style={{ color: "var(--ink)" }}>Note:</b> {order.notes}</p>
              ) : null}
            </div>

            <div style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a className="btn" href={whatsappUrl} target="_blank" rel="noreferrer">
                Send / Follow up on WhatsApp
              </a>
              <Link className="btn ghost" href="/">Continue shopping</Link>
            </div>
            <p className="help" style={{ marginTop: 14 }}>
              Save this page link to track your order status. No login is needed.
            </p>
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
