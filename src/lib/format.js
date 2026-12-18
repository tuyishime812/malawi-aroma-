export function fmtMWK(n) {
  return "MWK " + Math.round(Number(n) || 0).toLocaleString("en-US");
}

export function fmtDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function shortDate(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function uid(prefix = "id") {
  return prefix + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export function orderRef() {
  const n = Date.now().toString().slice(-6);
  const r = Math.floor(100 + Math.random() * 900);
  return `AM-${n}${r}`;
}
