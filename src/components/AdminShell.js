"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/deliveries", label: "Deliveries" },
  { href: "/admin/staff", label: "Delivery staff" },
  { href: "/admin/finance", label: "Finance" },
  { href: "/admin/settings", label: "Website content" },
];

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="side-title">Aroma Admin</div>
        <nav aria-label="Admin">
          {links.map((l) => {
            const on = l.exact ? pathname === l.href : pathname?.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} className={on ? "on" : ""}>
                <span>{l.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="side-foot">
          <div style={{ marginBottom: 10 }}>Signed in as admin</div>
          <button className="chip" style={{ color: "#f4d7b0", borderColor: "rgba(255,255,255,.2)" }} onClick={logout} type="button">
            Log out
          </button>
          <div style={{ marginTop: 14 }}>
            <Link href="/">← View shop</Link>
          </div>
        </div>
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
