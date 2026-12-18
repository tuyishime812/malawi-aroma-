"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);
const STORAGE_KEY = "aroma_cart_v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]); // {id, name, price, qty, accent, accentDeep}
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items, ready]);

  const api = useMemo(() => {
    const count = items.reduce((s, i) => s + i.qty, 0);
    const total = items.reduce((s, i) => s + i.qty * i.price, 0);
    return {
      items,
      count,
      total,
      open,
      openCart: () => setOpen(true),
      closeCart: () => setOpen(false),
      addItem(product, qty = 1, options = {}) {
        const size = options.size || "50 ml";
        const key = `${product.id}__${size}`;
        const price = Number(options.price ?? product.price);
        setItems((prev) => {
          const found = prev.find((p) => p.key === key);
          if (found) {
            return prev.map((p) => (p.key === key ? { ...p, qty: p.qty + qty } : p));
          }
          return [...prev, {
            key,
            id: product.id,
            name: product.name,
            price,
            qty,
            size,
            image: product.image || "",
            accent: product.accent,
            accentDeep: product.accentDeep,
          }];
        });
        setOpen(true);
      },
      setQty(key, qty) {
        setItems((prev) => {
          if (qty <= 0) return prev.filter((p) => (p.key || p.id) !== key);
          return prev.map((p) => ((p.key || p.id) === key ? { ...p, qty } : p));
        });
      },
      removeItem(key) {
        setItems((prev) => prev.filter((p) => (p.key || p.id) !== key));
      },
      clear() {
        setItems([]);
      },
    };
  }, [items, open, ready]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
