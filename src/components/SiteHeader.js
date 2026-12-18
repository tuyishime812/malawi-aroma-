"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "./CartContext";
import CartDrawer from "./CartDrawer";

export default function SiteHeader({ brandName = "Aroma Malawi Perfumes" }) {
  const pathname = usePathname();
  const { count, openCart } = useCart();
  const onShop = pathname === "/";
  const onCheckout = pathname?.startsWith("/checkout");

  return (
    <>
      <header className="site-header">
        <Link className="brand" href="/">
          <i className="brand-mark" aria-hidden="true" />
          <span>{brandName}</span>
        </Link>
        <nav className="main-nav" aria-label="Main">
          <Link href="/" className={onShop ? "on" : ""}>Shop</Link>
          <Link href="/checkout" className={onCheckout ? "on" : ""}>Checkout</Link>
        </nav>
        <button className="cart-btn" onClick={openCart} aria-label="Open cart">
          Cart <b>{count}</b>
        </button>
      </header>
      <CartDrawer />
    </>
  );
}
