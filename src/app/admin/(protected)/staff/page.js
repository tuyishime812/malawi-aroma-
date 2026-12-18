"use client";

import { useEffect, useState } from "react";

const empty = { name: "", phone: "", role: "Rider", active: true };

export default function AdminStaffPage() {
  const [staff, setStaff] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  async function load() {
    try {
      setLoading(true);
      const [sRes, oRes] = await Promise.all([
        fetch("/api/admin/staff", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
      ]);
      const sJson = await sRes.json();
      const oJson = await oRes.json();
      if (!sRes.ok) throw new Error(sJson.error || "Failed to load staff");
      setStaff(sJson.staff || []);
      setOrders(oJson.orders || []);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load staff");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function startEdit(member) {
    setEditingId(member.id);
    setForm({ name: member.name || "", phone: member.phone || "", role: member.role || "Rider", active: member.active !== false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(empty);
  }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const url = editingId ? `/api/admin/staff/${editingId}` : "/api/admin/staff";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save staff");
      setNotice(editingId ? "Staff member updated." : "Delivery staff member added.");
      setTimeout(() => setNotice(""), 2000);
      cancelEdit();
      await load();
    } catch (err) {
      setError(err.message || "Failed to save staff");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(member) {
    try {
      const res = await fetch(`/api/admin/staff/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !member.active }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      setStaff((prev) => prev.map((s) => (s.id === member.id ? json.staff : s)));
    } catch (err) {
      setError(err.message || "Update failed");
    }
  }

  async function remove(member) {
    if (!confirm(`Remove ${member.name}? They will be unassigned from any orders.`)) return;
    try {
      const res = await fetch(`/api/admin/staff/${member.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed");
      setStaff((prev) => prev.filter((s) => s.id !== member.id));
      if (editingId === member.id) cancelEdit();
    } catch (err) {
      setError(err.message || "Delete failed");
    }
  }

  function assignedCount(id) {
    return orders.filter((o) => o.deliveryStaffId === id && o.status !== "delivered" && o.status !== "cancelled").length;
  }
  function deliveredCount(id) {
    return orders.filter((o) => o.deliveryStaffId === id && o.status === "delivered").length;
  }

  return (
    <div>
      <div className="admin-top">
        <div>
          <h1>Delivery staff</h1>
          <p>Add, edit, and manage the people who deliver Aroma Malawi orders.</p>
        </div>
        <button className="btn small ghost" onClick={load} type="button">{loading ? "Refreshing..." : "Refresh"}</button>
      </div>

      {error ? <div className="form-error">{error}</div> : null}
      {notice ? <div className="form-success">{notice}</div> : null}

      <div className="admin-grid" style={{ gridTemplateColumns: "minmax(0, 420px) minmax(0, 1fr)" }}>
        <div className="panel-card">
          <h2>{editingId ? "Edit staff member" : "Add staff member"}</h2>
          <p className="sub">{editingId ? "Update staff details and save." : "Create a delivery person you can assign to orders."}</p>
          <form onSubmit={save}>
            <div className="field">
              <label htmlFor="sname">Full name *</label>
              <input id="sname" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Kondwani Mkandawire" required />
            </div>
            <div className="field">
              <label htmlFor="sphone">Phone number</label>
              <input id="sphone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+265 ..." />
            </div>
            <div className="field">
              <label htmlFor="srole">Role</label>
              <select id="srole" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option>Rider</option>
                <option>Driver</option>
                <option>Courier</option>
                <option>Dispatcher</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn" type="submit" disabled={saving} style={{ width: editingId ? "auto" : "100%" }}>
                {saving ? "Saving..." : editingId ? "Save changes" : "Add staff member"}
              </button>
              {editingId ? <button className="btn ghost" type="button" onClick={cancelEdit}>Cancel</button> : null}
            </div>
          </form>
        </div>

        <div>
          <div className="table-wrap">
            <div className="table-head">
              <h2>Team</h2>
              <span style={{ color: "var(--mute)", fontSize: 13 }}>{staff.length} members</span>
            </div>
            {staff.length === 0 ? (
              <div className="table-empty">{loading ? "Loading..." : "No delivery staff yet. Add your first team member."}</div>
            ) : (
              <div style={{ padding: 20 }}>
                <div className="staff-grid">
                  {staff.map((s) => (
                    <div className="staff-card" key={s.id} style={{ opacity: s.active ? 1 : 0.7 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
                        <div>
                          <h3>{s.name}</h3>
                          <div className="meta">{s.role}{s.phone ? ` · ${s.phone}` : ""}</div>
                        </div>
                        <span className={`pill ${s.active ? "delivered" : "cancelled"}`}>{s.active ? "Active" : "Inactive"}</span>
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <span className="pill pending">{assignedCount(s.id)} active</span>
                        <span className="pill confirmed">{deliveredCount(s.id)} delivered</span>
                      </div>
                      <div className="staff-foot">
                        <button className="link-btn" type="button" onClick={() => startEdit(s)}>Edit</button>
                        <button className="link-btn" type="button" onClick={() => toggleActive(s)}>
                          {s.active ? "Set inactive" : "Set active"}
                        </button>
                        <button className="link-btn danger" type="button" onClick={() => remove(s)}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
