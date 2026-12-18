import { redirect } from "next/navigation";
import { isAuthed } from "@/lib/auth";
import AdminShell from "@/components/AdminShell";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({ children }) {
  const ok = await isAuthed();
  if (!ok) redirect("/admin/login");
  return <AdminShell>{children}</AdminShell>;
}
