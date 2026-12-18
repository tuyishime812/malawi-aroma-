import { fmtMWK } from "./format";

export const SELLER_WHATSAPP_NUMBER =
  (process.env.NEXT_PUBLIC_SELLER_WHATSAPP || "265991000000").replace(/[^\d]/g, "");

export function buildOrderWhatsAppMessage(order) {
  const items = (order.items || [])
    .map((i) => `- ${i.name} x${i.qty} (${fmtMWK(i.price * i.qty)})`)
    .join("\n");

  const paymentMethod =
    order.paymentMethod === "paychangu" ? "PayChangu (online)" : "Cash on delivery";

  const paymentStatus = (order.paymentStatus || "unpaid").toUpperCase();

  return [
    "Hello Aroma Malawi Perfumes, I have placed an order.",
    "",
    `Order Ref: ${order.ref}`,
    `Name: ${order.customer?.name || ""}`,
    `Phone: ${order.customer?.phone || ""}`,
    `City: ${order.customer?.city || ""}`,
    `Address: ${order.customer?.address || ""}`,
    "",
    "Items:",
    items,
    "",
    `Total: ${fmtMWK(order.total)}`,
    `Payment Method: ${paymentMethod}`,
    `Payment Status: ${paymentStatus}`,
    order.notes ? `Note: ${order.notes}` : null,
    "",
    "Please confirm my order and delivery. Thank you.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function sellerWhatsAppUrl(order, numberOverride) {
  const text = buildOrderWhatsAppMessage(order);
  const number = String(numberOverride || SELLER_WHATSAPP_NUMBER).replace(/[^\d]/g, "") || SELLER_WHATSAPP_NUMBER;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
