"use client";

import { useEffect, useState } from "react";
import { fmtMWK } from "@/lib/format";

const empty = { name: "", category: "Unisex", price: "", notes: "", tag: "", accent: "#d9c7b5", accentDeep: "#6b4a2f", image: "" };

export default function AdminProductsPage() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    try {
      setLoading(true);
      const res = await fetch("/api/products", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load products");
      setProducts(json.products || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  function startEdit(p) {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      category: p.category || "Unisex",
      price: String(p.price ?? ""),
      notes: p.notes || "",
      tag: p.tag || "",
      accent: p.accent || "#d9c7b5",
      accentDeep: p.accentDeep || "#6b4a2f",
      image: p.image || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(empty);
  }

  async function onImageFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setError("Image is too large. Please use an image under 1.5MB, or paste an image URL instead.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => set("image", String(reader.result || ""));
    reader.readAsDataURL(file);
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, price: Number(form.price || 0) };
      const url = editingId ? `/api/products/${editingId}` : "/api/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save product");
      setNotice(editingId ? "Product updated." : "Product added.");
      setTimeout(() => setNotice(""), 2000);
      cancelEdit();
      await load();
    } catch (err) {
      setError(err.message || "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  async function removeProduct(p) {
    if (!confirm(`Delete "${p.name}"? This will remove it from the website.`)) return;
    try {
      const res = await fetch(`/api/products/${p.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete product");
      setProducts((prev) => prev.filter((x) => x.id !== p.id));
      if (editingId === p.id) cancelEdit();
    } catch (err) {
      setError(err.message || "Failed to delete product");
    }
  }

  return (
    <div>
      <div className="admin-top">
        <div>
          <h1>Products</h1>
          <p>Add, edit, or remove products shown on the website.</p>
        </div>
        <button className="btn small ghost" onClick={load} type="button">{loading ? "Refreshing..." : "Refresh"}</button>
      </div>

      {error ? <div className="form-error">{error}</div> : null}
      {notice ? <div className="form-success">{notice}</div> : null}

      <div className="admin-grid" style={{ gridTemplateColumns: "minmax(0, 420px) minmax(0, 1fr)" }}>
        <div className="panel-card">
          <h2>{editingId ? "Edit product" : "Add product"}</h2>
          <p className="sub">{editingId ? "Update the product details and save changes." : "Create a new product for the shop."}</p>
          <form onSubmit={save}>
            <div className="field">
              <label htmlFor="pname">Product name *</label>
              <input id="pname" value={form.name} onChange={(e) => set("name", e.target.value)} required />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="pcat">Category</label>
                <select id="pcat" value={form.category} onChange={(e) => set("category", e.target.value)}>
                  <option>Women</option>
                  <option>Men</option>
                  <option>Unisex</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="pprice">Price (MWK) *</label>
                <input id="pprice" type="number" min="0" value={form.price} onChange={(e) => set("price", e.target.value)} required />
              </div>
            </div>
            <div className="field">
              <label htmlFor="pnotes">Notes / scent description</label>
              <input id="pnotes" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="e.g. Sea salt, bergamot, driftwood" />
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="ptag">Tag (optional)</label>
                <input id="ptag" value={form.tag} onChange={(e) => set("tag", e.target.value)} placeholder="Bestseller / New / Premium" />
              </div>
              <div className="field">
                <label htmlFor="pimage">Image URL (optional)</label>
                <input id="pimage" value={form.image} onChange={(e) => set("image", e.target.value)} placeholder="https://..." />
              </div>
            </div>
            <div className="field">
              <label htmlFor="pfile">Or upload image</label>
              <input id="pfile" type="file" accept="image/*" onChange={onImageFile} />
              <p className="help">Small images work best (under 1.5MB). You can also use an image URL.</p>
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="paccent">Accent color</label>
                <input id="paccent" value={form.accent} onChange={(e) => set("accent", e.target.value)} placeholder="#d9c7b5" />
              </div>
              <div className="field">
                <label htmlFor="paccent2">Deep color</label>
                <input id="paccent2" value={form.accentDeep} onChange={(e) => set("accentDeep", e.target.value)} placeholder="#6b4a2f" />
              </div>
            </div>
            {form.image ? (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 13, color: "var(--mute)", marginBottom: 6 }}>Image preview</div>
                <img src={form.image} alt="Preview" style={{ width: 120, height: 120, objectFit: "cover", borderRadius: 10, border: "1px solid var(--line)", background: "#fff" }} />
              </div>
            ) : null}
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn" type="submit" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add product"}</button>
              {editingId ? <button className="btn ghost" type="button" onClick={cancelEdit}>Cancel</button> : null}
            </div>
          </form>
        </div>

        <div className="table-wrap">
          <div className="table-head">
            <h2>All products</h2>
            <span style={{ color: "var(--mute)", fontSize: 13 }}>{products.length} products</span>
          </div>
          <div className="table-scroll">
            <table style={{ minWidth: 760 }}>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Tag</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 ? (
                  <tr><td colSpan="5" className="table-empty">{loading ? "Loading..." : "No products yet."}</td></tr>
                ) : products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 44, height: 44, borderRadius: 8, background: `${p.accent || "#eee"}44`, border: "1px solid var(--line)", overflow: "hidden", display: "grid", placeItems: "center", flexShrink: 0 }}>
                          {p.image ? <img src={p.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <span style={{ fontSize: 11, color: "var(--mute)" }}>AMP</span>}
                        </div>
                        <div>
                          <div className="td-main">{p.name}</div>
                          <div className="td-sub">{p.notes}</div>
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td className="td-main" style={{ whiteSpace: "nowrap" }}>{fmtMWK(p.price)}</td>
                    <td>{p.tag ? <span className="pill confirmed">{p.tag}</span> : <span style={{ color: "var(--mute)" }}>—</span>}</td>
                    <td>
                      <div className="action-row">
                        <button className="link-btn" type="button" onClick={() => startEdit(p)}>Edit</button>
                        <button className="link-btn danger" type="button" onClick={() => removeProduct(p)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
