import { promises as fs } from "fs";
import path from "path";
import { uid, orderRef } from "./format";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

function seed() {
  const now = Date.now();
  const ago = (mins) => new Date(now - mins * 60000).toISOString();
  return {
    orders: [
      {
        id: uid("ord"),
        ref: "AM-100001",
        customer: { name: "Chikondi Banda", phone: "+265 991 234 567", email: "chikondi@example.com", address: "Area 47, Sector 3", city: "Lilongwe" },
        items: [{ id: 2, name: "Mango Grove", price: 52000, qty: 1 }],
        total: 52000,
        status: "delivered",
        paymentStatus: "paid",
        paymentMethod: "cash_on_delivery",
        paymentRef: null,
        txRef: null,
        deliveryStaffId: "stf_1",
        notes: "",
        createdAt: ago(60 * 48),
        updatedAt: ago(60 * 20),
      },
      {
        id: uid("ord"),
        ref: "AM-100002",
        customer: { name: "Tiyamike Phiri", phone: "+265 881 555 010", email: "tiyamike@example.com", address: "Namiwawa, Plot 12", city: "Blantyre" },
        items: [{ id: 4, name: "Baobab Oud", price: 89000, qty: 1 }, { id: 6, name: "Rainmaker", price: 46000, qty: 1 }],
        total: 135000,
        status: "out_for_delivery",
        paymentStatus: "paid",
        paymentMethod: "paychangu",
        paymentRef: "PAY-TEST-1002",
        txRef: "TX-1002",
        deliveryStaffId: "stf_2",
        notes: "Leave at gate if not home",
        createdAt: ago(60 * 8),
        updatedAt: ago(60 * 2),
      },
      {
        id: uid("ord"),
        ref: "AM-100003",
        customer: { name: "Mphatso Mwale", phone: "+265 995 700 222", email: "mphatso@example.com", address: "Zolozolo", city: "Mzuzu" },
        items: [{ id: 5, name: "Frangipani Night", price: 61000, qty: 2 }],
        total: 122000,
        status: "confirmed",
        paymentStatus: "paid",
        paymentMethod: "paychangu",
        paymentRef: "PAY-TEST-1003",
        txRef: "TX-1003",
        deliveryStaffId: "stf_3",
        notes: "",
        createdAt: ago(60 * 5),
        updatedAt: ago(60 * 3),
      },
      {
        id: uid("ord"),
        ref: "AM-100004",
        customer: { name: "Limbani Jere", phone: "+265 882 300 888", email: "limbani@example.com", address: "Area 25", city: "Lilongwe" },
        items: [{ id: 1, name: "Lakeshore Dawn", price: 48000, qty: 1 }],
        total: 48000,
        status: "pending",
        paymentStatus: "unpaid",
        paymentMethod: "cash_on_delivery",
        paymentRef: null,
        txRef: null,
        deliveryStaffId: null,
        notes: "",
        createdAt: ago(60),
        updatedAt: ago(60),
      },
      {
        id: uid("ord"),
        ref: "AM-100005",
        customer: { name: "Dalitso Tembo", phone: "+265 999 111 432", email: "dalitso@example.com", address: "Chinyonga", city: "Blantyre" },
        items: [{ id: 8, name: "Kwacha Gold", price: 75000, qty: 1 }],
        total: 75000,
        status: "pending",
        paymentStatus: "unpaid",
        paymentMethod: "paychangu",
        paymentRef: null,
        txRef: null,
        deliveryStaffId: null,
        notes: "Birthday gift, please wrap nicely",
        createdAt: ago(15),
        updatedAt: ago(15),
      },
    ],
    staff: [
      { id: "stf_1", name: "Kondwani Mkandawire", phone: "+265 991 000 111", role: "Driver", active: true, createdAt: ago(60 * 24 * 30) },
      { id: "stf_2", name: "Yamikani Chirwa", phone: "+265 882 000 222", role: "Rider", active: true, createdAt: ago(60 * 24 * 20) },
      { id: "stf_3", name: "Thoko Nkhoma", phone: "+265 995 000 333", role: "Driver", active: true, createdAt: ago(60 * 24 * 10) },
    ],
  };
}

async function ensureDB() {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(seed(), null, 2), "utf8");
  }
}

export async function readDB() {
  await ensureDB();
  const raw = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(raw);
}

export async function writeDB(data) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = DB_PATH + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, DB_PATH);
  return data;
}

export async function createOrder(input) {
  const db = await readDB();
  const order = {
    id: uid("ord"),
    ref: orderRef(),
    customer: {
      name: input.customer?.name?.trim() || "",
      phone: input.customer?.phone?.trim() || "",
      email: input.customer?.email?.trim() || "",
      address: input.customer?.address?.trim() || "",
      city: input.customer?.city?.trim() || "",
    },
    items: (input.items || []).map((it) => ({
      id: Number(it.id),
      name: it.name,
      price: Number(it.price),
      qty: Math.max(1, Number(it.qty) || 1),
    })),
    total: Number(input.total) || 0,
    status: "pending",
    paymentStatus: "unpaid",
    paymentMethod: input.paymentMethod === "paychangu" ? "paychangu" : "cash_on_delivery",
    paymentRef: null,
    txRef: input.txRef || null,
    deliveryStaffId: null,
    notes: (input.notes || "").trim(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  // recompute total server-side
  order.total = order.items.reduce((s, it) => s + it.price * it.qty, 0);
  db.orders.unshift(order);
  await writeDB(db);
  return order;
}

export async function getOrder(id) {
  const db = await readDB();
  return db.orders.find((o) => o.id === id || o.ref === id) || null;
}

export async function updateOrder(id, patch) {
  const db = await readDB();
  const idx = db.orders.findIndex((o) => o.id === id || o.ref === id);
  if (idx === -1) return null;
  const allowed = ["status", "paymentStatus", "paymentRef", "txRef", "deliveryStaffId", "notes", "updatedAt"];
  for (const k of Object.keys(patch)) {
    if (allowed.includes(k)) db.orders[idx][k] = patch[k];
  }
  db.orders[idx].updatedAt = new Date().toISOString();
  await writeDB(db);
  return db.orders[idx];
}

export async function listOrders() {
  const db = await readDB();
  return db.orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function listStaff() {
  const db = await readDB();
  return db.staff;
}

export async function createStaff(input) {
  const db = await readDB();
  const member = {
    id: uid("stf"),
    name: (input.name || "").trim(),
    phone: (input.phone || "").trim(),
    role: (input.role || "Rider").trim(),
    active: input.active !== false,
    createdAt: new Date().toISOString(),
  };
  db.staff.push(member);
  await writeDB(db);
  return member;
}

export async function updateStaff(id, patch) {
  const db = await readDB();
  const idx = db.staff.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  for (const k of ["name", "phone", "role", "active"]) {
    if (patch[k] !== undefined) db.staff[idx][k] = patch[k];
  }
  await writeDB(db);
  return db.staff[idx];
}

export async function deleteStaff(id) {
  const db = await readDB();
  const before = db.staff.length;
  db.staff = db.staff.filter((s) => s.id !== id);
  // unassign from orders
  db.orders.forEach((o) => { if (o.deliveryStaffId === id) o.deliveryStaffId = null; });
  await writeDB(db);
  return db.staff.length < before;
}
