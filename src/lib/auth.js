import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE = "aroma_admin_session";

function secret() {
  return process.env.SESSION_SECRET || "dev-insecure-secret-change-me";
}

function sign(value) {
  const sig = crypto.createHmac("sha256", secret()).update(value).digest("hex");
  return `${value}.${sig}`;
}

function verify(signed) {
  if (!signed || !signed.includes(".")) return null;
  const idx = signed.lastIndexOf(".");
  const value = signed.slice(0, idx);
  const sig = signed.slice(idx + 1);
  const expected = crypto.createHmac("sha256", secret()).update(value).digest("hex");
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length) return null;
    if (!crypto.timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  // value is timestamp
  const ts = Number(value);
  if (!Number.isFinite(ts)) return null;
  // 7 day expiry
  if (Date.now() - ts > 7 * 24 * 60 * 60 * 1000) return null;
  return { ts };
}

export function isAdminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function checkPassword(password) {
  const expected = process.env.ADMIN_PASSWORD || "aroma2026";
  if (!password || typeof password !== "string") return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  if (a.length !== b.length) {
    // still do a compare to avoid obvious timing leak shape, but lengths differ
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(expected));
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function createSessionValue() {
  return sign(String(Date.now()));
}

export async function setSessionCookie() {
  const jar = await cookies();
  jar.set(COOKIE, createSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

export async function isAuthed() {
  const jar = await cookies();
  const val = jar.get(COOKIE)?.value;
  return Boolean(verify(val));
}

export async function requireAdmin() {
  const ok = await isAuthed();
  if (!ok) {
    return { ok: false, response: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { ok: true };
}
