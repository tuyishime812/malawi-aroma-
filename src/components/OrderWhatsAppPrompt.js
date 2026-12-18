"use client";

import { useEffect, useState } from "react";

export default function OrderWhatsAppPrompt({ whatsappUrl, shouldAutoOpen }) {
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (!shouldAutoOpen || opened) return;
    // Auto-open once. Use a short delay so the page renders first.
    const t = setTimeout(() => {
      setOpened(true);
      // Try a new tab first so the buyer can still view their order dashboard.
      const win = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
      if (!win) {
        // Popup blocked fallback: navigate current tab.
        window.location.href = whatsappUrl;
      }
    }, 700);
    return () => clearTimeout(t);
  }, [shouldAutoOpen, opened, whatsappUrl]);

  return (
    <div className="panel-card" style={{ marginBottom: 20, borderColor: "#cfe3d8", background: "#f6fbf8" }}>
      <h2 style={{ marginBottom: 8 }}>Confirm your order on WhatsApp</h2>
      <p className="sub" style={{ marginBottom: 16 }}>
        To complete your order, send the order details to Aroma Malawi Perfumes on WhatsApp. This helps us confirm your order and delivery quickly.
      </p>
      <a className="btn" href={whatsappUrl} target="_blank" rel="noreferrer">
        Send order on WhatsApp
      </a>
      <p className="help" style={{ marginTop: 10 }}>
        If WhatsApp did not open automatically, tap the button above.
      </p>
    </div>
  );
}
