import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listStaff, createStaff } from "@/lib/db";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const staff = await listStaff();
  return NextResponse.json({ staff });
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    const body = await request.json();
    if (!body.name || !String(body.name).trim()) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }
    const member = await createStaff({
      name: body.name,
      phone: body.phone || "",
      role: body.role || "Rider",
      active: body.active !== false,
    });
    return NextResponse.json({ staff: member }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "Failed to create staff member" }, { status: 500 });
  }
}
