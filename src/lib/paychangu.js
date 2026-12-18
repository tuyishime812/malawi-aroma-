const PAYCHANGU_BASE = "https://api.paychangu.com";

export function getPaychanguSecret() {
  return process.env.PAYCHANGU_SECRET_KEY || "";
}

export function isPaychanguConfigured() {
  const k = getPaychanguSecret();
  return Boolean(k) && !k.includes("your-secret-key-here");
}

export async function initiatePaychanguPayment({ amount, email, firstName, lastName, txRef, callbackUrl, returnUrl, description }) {
  const secret = getPaychanguSecret();
  if (!secret) throw new Error("PayChangu secret key is not configured");

  const res = await fetch(`${PAYCHANGU_BASE}/payment`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${secret}`,
    },
    body: JSON.stringify({
      amount: String(amount),
      currency: "MWK",
      email: email || "",
      first_name: firstName || "Customer",
      last_name: lastName || "",
      callback_url: callbackUrl,
      return_url: returnUrl,
      tx_ref: txRef,
      customization: {
        title: "Aroma Malawi Perfumes",
        description: description || "Perfume order payment",
      },
      meta: {
        source: "aroma-malawi-perfumes",
      },
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || data?.error || `PayChangu error (${res.status})`;
    throw new Error(msg);
  }
  // PayChangu returns {status, message, data: {checkout_url, ...}}
  const checkoutUrl = data?.data?.checkout_url || data?.checkout_url;
  if (!checkoutUrl) {
    throw new Error("PayChangu did not return a checkout URL");
  }
  return { checkoutUrl, raw: data };
}

export async function verifyPaychanguPayment(txRef) {
  const secret = getPaychanguSecret();
  if (!secret) throw new Error("PayChangu secret key is not configured");

  const res = await fetch(`${PAYCHANGU_BASE}/verify-payment/${encodeURIComponent(txRef)}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${secret}`,
    },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.message || data?.error || `PayChangu verify error (${res.status})`;
    throw new Error(msg);
  }
  // expected shape: {status: "success", data: {status: "success"/"failed"/..., amount, ...}}
  const paymentStatus = data?.data?.status || data?.status;
  const ok = paymentStatus === "success" || paymentStatus === "successful";
  return { ok, paymentStatus, raw: data };
}
