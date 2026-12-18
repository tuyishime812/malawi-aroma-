"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import BottleArt from "@/components/BottleArt";
import { useCart } from "@/components/CartContext";
import { fmtMWK } from "@/lib/format";

const CATEGORIES = ["All", "Women", "Men", "Unisex"];
const SIZES = [
  { label: "30 ml", factor: 0.65 },
  { label: "50 ml", factor: 1 },
  { label: "100 ml", factor: 1.75 },
];

function priceFor(product, sizeLabel) {
  const s = SIZES.find((x) => x.label === sizeLabel) || SIZES[1];
  return Math.round((Number(product.price) || 0) * s.factor);
}

export default function Storefront({ products = [], settings = {} }) {
  const [cat, setCat] = useState("All");
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState(null);
  const [size, setSize] = useState("50 ml");
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();

  const items = useMemo(() => products.filter((p) => cat === "All" || p.category === cat), [products, cat]);

  useEffect(() => {
    if (!selected) return;
    setSize("50 ml");
    setQty(1);
  }, [selected?.id]);

  function handleAdd(p, chosenSize = "50 ml", chosenQty = 1) {
    const finalPrice = priceFor(p, chosenSize);
    addItem(p, chosenQty, { size: chosenSize, price: finalPrice });
    setNotice(`${p.name} (${chosenSize}) added to cart`);
    window.clearTimeout(handleAdd._t);
    handleAdd._t = window.setTimeout(() => setNotice(""), 2200);
  }

  function closeModal() {
    setSelected(null);
  }

  const modalPrice = selected ? priceFor(selected, size) : 0;
  const modalTotal = modalPrice * qty;

  return (
    <>
      <SiteHeader brandName={settings.brandName} />
      <main>
        <section className="container" id="shop">
          <div className="hero">
            <div>
              <p style={{ color: "var(--lake)", fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", fontSize: 13, marginBottom: 14 }}>
                {settings.heroEyebrow || "Blended in the Warm Heart of Africa"}
              </p>
              <h1>{settings.heroTitle || "Fine fragrances, blended in Malawi."}</h1>
              <p>{settings.heroDescription || "Eau de parfum for women, men and everyone in between."}</p>
              <div className="hero-actions">
                <a className="btn" href="#catalogue">Shop fragrances</a>
                <Link className="btn ghost" href="/checkout">Go to checkout</Link>
              </div>
            </div>
            <div className="stage" aria-hidden="true">
              <svg viewBox="0 0 400 400">
                <path className="wisp" d="M190 120 C150 90 230 70 190 30" />
                <path className="wisp" d="M205 120 C250 80 170 60 215 20" />
                <path className="wisp" d="M220 125 C190 95 260 85 240 40" />
                <g className="wave">
                  <path d="M-80 330 q40 -22 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V420 H-80Z" fill="var(--lake)" opacity=".35" />
                  <path d="M-80 352 q40 -22 80 0 t80 0 t80 0 t80 0 t80 0 t80 0 t80 0 V420 H-80Z" fill="var(--lake)" opacity=".6" />
                </g>
                <g className="float">
                  <rect x="178" y="108" width="44" height="30" rx="6" fill="var(--gold)" />
                  <rect x="190" y="136" width="20" height="16" fill="var(--ink)" opacity=".7" />
                  <rect x="120" y="150" width="160" height="170" rx="30" fill="var(--surface)" stroke="var(--ink)" strokeWidth="3" />
                  <path d="M126 230 q40 -20 80 0 t68 0 V300 q0 14 -14 14 H140 q-14 0 -14 -14Z" fill="var(--gold)" opacity=".9" />
                  <text x="200" y="272" textAnchor="middle" fontFamily="Cormorant Garamond,serif" fontWeight="700" fontSize="22" fill="#1b1200">Aroma</text>
                </g>
              </svg>
            </div>
          </div>

          <ul className="trust">
            <li><b>100% authentic</b><span>Every bottle checked before dispatch</span></li>
            <li><b>Nationwide delivery</b><span>{settings.deliveryText || "We deliver across Malawi"}</span></li>
            <li><b>Flexible payment</b><span>{settings.paymentText || "Airtel Money, TNM Mpamba, card or cash on delivery"}</span></li>
            <li><b>Gift ready</b><span>Complimentary gift wrapping on request</span></li>
          </ul>

          <div className="bar" id="catalogue">
            <h2>The collection</h2>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {CATEGORIES.map((c) => (
                <button key={c} className={`chip ${cat === c ? "on" : ""}`} onClick={() => setCat(c)} type="button">
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid">
            {items.map((p) => (
              <article className="card" key={p.id} onClick={() => setSelected(p)} style={{ cursor: "pointer" }}>
                <div className="art" style={{ background: `${p.accent || "#eee"}33` }}>
                  {p.tag ? <span className="tag-pill">{p.tag}</span> : null}
                  {p.image ? (
                    <img src={p.image} alt={p.name} style={{ width: "78%", height: "78%", objectFit: "contain", position: "relative", zIndex: 1 }} />
                  ) : (
                    <BottleArt product={p} />
                  )}
                </div>
                <h3>{p.name}</h3>
                <small>{p.category}, eau de parfum</small>
                <p className="notes">{p.notes}</p>
                <div className="row">
                  <span className="price">{fmtMWK(p.price)}</span>
                  <button
                    className="add"
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setSelected(p); }}
                  >
                    View / Order
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer settings={settings} />
      <div className={`toast ${notice ? "on" : ""}`} role="status" aria-live="polite">{notice}</div>

      {selected ? (
        <div className={`scrim on`} onClick={closeModal} style={{ zIndex: 80 }}>
          <div
            className="panel-card"
            style={{ width: "min(980px, calc(100vw - 32px))", margin: "5vh auto", maxHeight: "90vh", overflow: "auto", padding: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="product-modal-grid" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: 0 }}>
              <div style={{ background: `${selected.accent || "#eee"}33`, padding: 28, display: "grid", placeItems: "center", minHeight: 320 }}>
                {selected.image ? (
                  <img src={selected.image} alt={selected.name} style={{ width: "min(320px, 80%)", maxHeight: 420, objectFit: "contain" }} />
                ) : (
                  <BottleArt product={selected} size={220} />
                )}
              </div>
              <div style={{ padding: 28 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
                  <div>
                    <p style={{ color: "var(--lake)", fontWeight: 600, fontSize: 12, letterSpacing: ".06em", textTransform: "uppercase", margin: "0 0 8px" }}>
                      {selected.category} fragrance
                    </p>
                    <h2 style={{ font: "700 40px/1.05 var(--serif)", margin: 0 }}>{selected.name}</h2>
                  </div>
                  <button className="chip" type="button" onClick={closeModal}>Close</button>
                </div>

                <p style={{ color: "var(--mute)", margin: "14px 0 8px" }}>{selected.notes}</p>
                <p style={{ margin: "0 0 18px", fontSize: 15, lineHeight: 1.75 }}>
                  A premium {selected.category.toLowerCase()} eau de parfum from Aroma Malawi Perfumes. Perfect for everyday wear or special moments.
                  {selected.tag ? <span style={{ marginLeft: 8 }} className="pill confirmed">{selected.tag}</span> : null}
                </p>

                <div style={{ marginBottom: 18 }}>
                  <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>Choose size</div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    {SIZES.map((s) => {
                      const p = priceFor(selected, s.label);
                      const on = size === s.label;
                      return (
                        <button
                          key={s.label}
                          type="button"
                          className={`chip ${on ? "on" : ""}`}
                          onClick={() => setSize(s.label)}
                          style={{ minWidth: 110, padding: "10px 14px" }}
                        >
                          <span style={{ display: "block", fontWeight: 700 }}>{s.label}</span>
                          <span style={{ display: "block", fontSize: 12, opacity: 0.85 }}>{fmtMWK(p)}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ marginBottom: 18 }}>
                  <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>Quantity</div>
                  <div className="qty" style={{ justifyContent: "flex-start" }}>
                    <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                    <span style={{ minWidth: 24, textAlign: "center", fontWeight: 600 }}>{qty}</span>
                    <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(20, q + 1))}>+</button>
                  </div>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)", marginBottom: 18 }}>
                  <span style={{ color: "var(--mute)" }}>Total</span>
                  <span style={{ fontSize: 24, fontWeight: 700 }}>{fmtMWK(modalTotal)}</span>
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => {
                      handleAdd(selected, size, qty);
                      closeModal();
                    }}
                  >
                    Add to cart
                  </button>
                  <button className="btn ghost" type="button" onClick={closeModal}>Continue shopping</button>
                </div>
                <p className="help" style={{ marginTop: 12 }}>Select your size and quantity, then add to cart. You can add multiple products before checkout.</p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
