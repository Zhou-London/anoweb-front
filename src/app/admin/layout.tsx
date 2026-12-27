import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/api/server";
import AdminShell from "@/components/admin/AdminShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const me = await getCurrentUser();
  if (!me?.is_admin) redirect("/");

  return <AdminShell>{children}</AdminShell>;
}
