"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message || "Login failed");
      setLoading(false);
    }
  }

  return (
    <main className="login-wrap">
      <div className="login-card">
        <Link href="/" style={{ color: "var(--lake)", textDecoration: "none", fontWeight: 500, display: "inline-block", marginBottom: 18 }}>
          &larr; Back to shop
        </Link>
        <p style={{ color: "var(--lake)", fontWeight: 600, fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", margin: "0 0 8px" }}>
          Aroma Malawi Perfumes
        </p>
        <h1>Admin dashboard</h1>
        <p className="sub">Sign in to manage orders, deliveries, staff and finances.</p>
        {error ? <div className="form-error">{error}</div> : null}
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="password">Admin password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              required
              autoFocus
            />
            <p className="help">Default password is <code>aroma2026</code> (change it in <code>.env.local</code>).</p>
          </div>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}
