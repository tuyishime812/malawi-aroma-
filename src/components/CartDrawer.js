"use client";

import Link from "next/link";
import { useCart } from "./CartContext";
import { fmtMWK } from "@/lib/format";

export default function CartDrawer() {
  const { items, total, open, closeCart, setQty, removeItem } = useCart();

  return (
    <>
      <div className={`scrim ${open ? "on" : ""}`} onClick={closeCart} aria-hidden="true" />
      <aside className={`drawer ${open ? "on" : ""}`} aria-label="Cart" aria-hidden={!open}>
        <h2>
          <span>Your cart</span>
          <button className="chip" onClick={closeCart} type="button">Close</button>
        </h2>
        <div className="drawer-lines">
          {items.length === 0 ? (
            <p className="empty">Your cart is empty. Add a fragrance to start your order.</p>
          ) : (
            items.map((item) => (
              <div className="line" key={item.key || item.id}>
                <div className="t">
                  <b>{item.name}</b>
                  <small>{item.size ? `${item.size} · ` : ""}{fmtMWK(item.price)}</small>
                </div>
                <div className="qty">
                  <button type="button" aria-label={`Reduce ${item.name}`} onClick={() => setQty(item.key || item.id, item.qty - 1)}>−</button>
                  <span>{item.qty}</span>
                  <button type="button" aria-label={`Increase ${item.name}`} onClick={() => setQty(item.key || item.id, item.qty + 1)}>+</button>
                </div>
              </div>
            ))
          )}
        </div>
        <div className="drawer-total">
          <span>Total</span>
          <span>{fmtMWK(total)}</span>
        </div>
        {items.length > 0 ? (
          <Link className="btn" href="/checkout" onClick={closeCart}>
            Proceed to checkout
          </Link>
        ) : (
          <button className="btn" type="button" onClick={closeCart}>Continue shopping</button>
        )}
      </aside>
    </>
  );
}
