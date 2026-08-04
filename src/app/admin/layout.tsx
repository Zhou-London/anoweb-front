import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/api/server";
import AdminNav from "@/components/admin/AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const me = await getCurrentUser();
  if (!me?.is_admin) redirect("/");

  return (
    <div className="flex flex-col gap-8 md:flex-row">
      <AdminNav />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
