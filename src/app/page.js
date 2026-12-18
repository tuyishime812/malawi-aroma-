"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import Footer from "@/components/Footer";
import BottleArt from "@/components/BottleArt";
import { useCart } from "@/components/CartContext";
import { PRODUCTS, CATEGORIES } from "@/lib/products";
import { fmtMWK } from "@/lib/format";

export default function HomePage() {
  const [cat, setCat] = useState("All");
  const [notice, setNotice] = useState("");
  const { addItem } = useCart();

  const items = useMemo(() => PRODUCTS.filter((p) => cat === "All" || p.category === cat), [cat]);

  function handleAdd(p) {
    addItem(p, 1);
    setNotice(`${p.name} added to cart`);
    window.clearTimeout(handleAdd._t);
    handleAdd._t = window.setTimeout(() => setNotice(""), 2200);
  }

  return (
    <>
      <SiteHeader />
      <main>
        <section className="container" id="shop">
          <div className="hero">
            <div>
              <p style={{ color: "var(--lake)", fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", fontSize: 13, marginBottom: 14 }}>
                Blended in the Warm Heart of Africa
              </p>
              <h1>Fine fragrances, blended in Malawi.</h1>
              <p>
                Eau de parfum for women, men and everyone in between, inspired by Lake Malawi, ripe mango and the first rains. Delivered across the country.
              </p>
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
            <li><b>Nationwide delivery</b><span>2 to 4 days outside the main cities</span></li>
            <li><b>Flexible payment</b><span>PayChangu, Airtel Money, TNM Mpamba, card or cash on delivery</span></li>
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
              <article className="card" key={p.id}>
                <div className="art" style={{ background: `${p.accent}33` }}>
                  {p.tag ? <span className="tag-pill">{p.tag}</span> : null}
                  <BottleArt product={p} />
                </div>
                <h3>{p.name}</h3>
                <small>{p.category}, eau de parfum, 50 ml</small>
                <p className="notes">{p.notes}</p>
                <div className="row">
                  <span className="price">{fmtMWK(p.price)}</span>
                  <button className="add" type="button" onClick={() => handleAdd(p)}>Add to cart</button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <Footer />
      <div className={`toast ${notice ? "on" : ""}`} role="status" aria-live="polite">{notice}</div>
    </>
  );
}
