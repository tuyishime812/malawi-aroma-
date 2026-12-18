"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import { useCart } from "@/components/CartContext";
import { fmtMWK } from "@/lib/format";

const initial = { name: "", phone: "", email: "", address: "", city: "Lilongwe", notes: "" };

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clear } = useCart();
  const [form, setForm] = useState(initial);
  const [paymentMethod, setPaymentMethod] = useState("paychangu");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function set(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function placeOrder(e) {
    e.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your cart is empty. Add a fragrance before checking out.");
      return;
    }
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim() || !form.city.trim()) {
      setError("Please fill in your name, phone number, address and city.");
      return;
    }
    if (paymentMethod === "paychangu" && !form.email.trim()) {
      setError("An email address is required for PayChangu payment (used for the payment receipt).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: form,
          items: items.map((i) => ({
            id: i.id,
            name: i.size ? `${i.name} (${i.size})` : i.name,
            price: i.price,
            qty: i.qty,
          })),
          paymentMethod,
          notes: form.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place order");

      const order = data.order;

      if (paymentMethod === "paychangu") {
        const payRes = await fetch("/api/payments/paychangu/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId: order.id }),
        });
        const payData = await payRes.json();
        if (!payRes.ok) throw new Error(payData.error || "Could not start PayChangu payment");

        clear();
        window.location.href = payData.checkoutUrl;
        return;
      }

      clear();
      router.push(`/order/${order.id}?placed=1&whatsapp=1`);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="container">
        <div style={{ paddingTop: 28 }}>
          <Link href="/" style={{ color: "var(--lake)", textDecoration: "none", fontWeight: 500 }}>&larr; Back to shop</Link>
        </div>
        <div className="checkout-layout">
          <div className="panel-card">
            <h2>Checkout</h2>
            <p className="sub">Enter your delivery details and choose how you want to pay.</p>

            {error ? <div className="form-error">{error}</div> : null}

            <form onSubmit={placeOrder}>
              <div className="field">
                <label htmlFor="name">Full name *</label>
                <input id="name" value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Chikondi Banda" required />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="phone">Phone number *</label>
                  <input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+265 ..." required />
                </div>
                <div className="field">
                  <label htmlFor="email">Email address {paymentMethod === "paychangu" ? "*" : "(optional)"}</label>
                  <input id="email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" required={paymentMethod === "paychangu"} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="address">Delivery address *</label>
                <input id="address" value={form.address} onChange={(e) => set("address", e.target.value)} placeholder="Area, street, house/plot" required />
              </div>
              <div className="field-row">
                <div className="field">
                  <label htmlFor="city">City / Town *</label>
                  <select id="city" value={form.city} onChange={(e) => set("city", e.target.value)}>
                    <option>Lilongwe</option>
                    <option>Blantyre</option>
                    <option>Mzuzu</option>
                    <option>Zomba</option>
                    <option>Mangochi</option>
                    <option>Kasungu</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="notes">Order note (optional)</label>
                  <input id="notes" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Gift wrap, delivery instructions..." />
                </div>
              </div>

              <div style={{ marginTop: 22, marginBottom: 10, fontWeight: 600 }}>Payment method</div>
              <div className="pay-options">
                <label className={`pay-option ${paymentMethod === "paychangu" ? "on" : ""}`}>
                  <input type="radio" name="paymentMethod" value="paychangu" checked={paymentMethod === "paychangu"} onChange={() => setPaymentMethod("paychangu")} />
                  <div>
                    <b>Pay now with PayChangu <span className="pay-badge">Recommended</span></b>
                    <span>Pay securely with Airtel Money, TNM Mpamba, or bank card through PayChangu. You’ll be redirected to complete payment.</span>
                  </div>
                </label>
                <label className={`pay-option ${paymentMethod === "cash_on_delivery" ? "on" : ""}`}>
                  <input type="radio" name="paymentMethod" value="cash_on_delivery" checked={paymentMethod === "cash_on_delivery"} onChange={() => setPaymentMethod("cash_on_delivery")} />
                  <div>
                    <b>Cash on delivery</b>
                    <span>Pay in cash when your order is delivered. We’ll call to confirm your order first.</span>
                  </div>
                </label>
              </div>

              <button className="btn" type="submit" disabled={loading || items.length === 0} style={{ width: "100%" }}>
                {loading ? "Placing order..." : paymentMethod === "paychangu" ? `Pay ${fmtMWK(total)} with PayChangu` : `Place order (${fmtMWK(total)})`}
              </button>
              <p className="help" style={{ marginTop: 12 }}>
                By placing an order you agree to be contacted on the phone number provided for delivery confirmation.
              </p>
            </form>
          </div>

          <div className="panel-card">
            <h2>Order summary</h2>
            <p className="sub">{items.length} item{items.length === 1 ? "" : "s"} in your cart</p>
            {items.length === 0 ? (
              <p className="empty">Your cart is empty. <Link href="/" style={{ color: "var(--lake)" }}>Shop fragrances</Link></p>
            ) : (
              <div className="summary-items">
                {items.map((item) => (
                  <div className="summary-line" key={item.key || item.id}>
                    <div>
                      <div style={{ fontWeight: 500 }}>{item.name}{item.size ? ` (${item.size})` : ""}</div>
                      <div className="meta">Qty {item.qty} × {fmtMWK(item.price)}</div>
                    </div>
                    <div style={{ fontWeight: 600 }}>{fmtMWK(item.price * item.qty)}</div>
                  </div>
                ))}
              </div>
            )}
            <div className="summary-total">
              <span>Total</span>
              <span>{fmtMWK(total)}</span>
            </div>
            <p className="help" style={{ marginTop: 14 }}>Delivery details will be confirmed after your order is received.</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
