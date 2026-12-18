"use client";

import { useEffect, useState } from "react";

const defaults = {
  brandName: "",
  tagline: "",
  heroEyebrow: "",
  heroTitle: "",
  heroDescription: "",
  deliveryText: "",
  paymentText: "",
  whatsappNumber: "",
  phone: "",
  location: "",
  hours: "",
};

export default function AdminSettingsPage() {
  const [form, setForm] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/settings", { cache: "no-store" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load settings");
      setForm({ ...defaults, ...(json.settings || {}) });
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load settings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function set(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save settings");
      setForm({ ...defaults, ...(json.settings || {}) });
      setNotice("Website content saved. The storefront will show the updated content.");
      setTimeout(() => setNotice(""), 3000);
    } catch (err) {
      setError(err.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="admin-top">
        <div>
          <h1>Website content</h1>
          <p>Edit the text and contact details shown on the website. No code changes needed.</p>
        </div>
        <button className="btn small ghost" onClick={load} type="button">{loading ? "Refreshing..." : "Refresh"}</button>
      </div>

      {error ? <div className="form-error">{error}</div> : null}
      {notice ? <div className="form-success">{notice}</div> : null}

      <form onSubmit={save}>
        <div className="table-wrap" style={{ marginBottom: 20 }}>
          <div className="table-head"><h2>Brand & hero</h2></div>
          <div style={{ padding: 20 }}>
            <div className="field-row">
              <div className="field">
                <label>Brand name</label>
                <input value={form.brandName} onChange={(e) => set("brandName", e.target.value)} />
              </div>
              <div className="field">
                <label>Tagline</label>
                <input value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
              </div>
            </div>
            <div className="field">
              <label>Hero eyebrow text</label>
              <input value={form.heroEyebrow} onChange={(e) => set("heroEyebrow", e.target.value)} />
            </div>
            <div className="field">
              <label>Hero title</label>
              <input value={form.heroTitle} onChange={(e) => set("heroTitle", e.target.value)} />
            </div>
            <div className="field">
              <label>Hero description</label>
              <textarea value={form.heroDescription} onChange={(e) => set("heroDescription", e.target.value)} />
            </div>
          </div>
        </div>

        <div className="table-wrap" style={{ marginBottom: 20 }}>
          <div className="table-head"><h2>Delivery, payment & contact</h2></div>
          <div style={{ padding: 20 }}>
            <div className="field-row">
              <div className="field">
                <label>Delivery text</label>
                <input value={form.deliveryText} onChange={(e) => set("deliveryText", e.target.value)} placeholder="We deliver across Malawi" />
              </div>
              <div className="field">
                <label>Payment text</label>
                <input value={form.paymentText} onChange={(e) => set("paymentText", e.target.value)} placeholder="Airtel Money, TNM Mpamba, card or cash on delivery" />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>WhatsApp number (international, no +)</label>
                <input value={form.whatsappNumber} onChange={(e) => set("whatsappNumber", e.target.value)} placeholder="265991000000" />
                <p className="help">Used for the customer "Send order on WhatsApp" button.</p>
              </div>
              <div className="field">
                <label>Phone number</label>
                <input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+265 ..." />
              </div>
            </div>
            <div className="field-row">
              <div className="field">
                <label>Location</label>
                <input value={form.location} onChange={(e) => set("location", e.target.value)} />
              </div>
              <div className="field">
                <label>Business hours</label>
                <input value={form.hours} onChange={(e) => set("hours", e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <button className="btn" type="submit" disabled={saving}>{saving ? "Saving..." : "Save website content"}</button>
      </form>
    </div>
  );
}
