import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateStaff, deleteStaff } from "@/lib/db";

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  try {
    const body = await request.json();
    const updated = await updateStaff(params.id, body);
    if (!updated) return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
    return NextResponse.json({ staff: updated });
  } catch (err) {
    return NextResponse.json({ error: "Failed to update staff member" }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const ok = await deleteStaff(params.id);
  if (!ok) return NextResponse.json({ error: "Staff member not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
