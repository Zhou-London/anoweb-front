import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { MysteryCode } from "@/lib/api/types";
import CodesManager from "@/components/admin/CodesManager";

export const metadata: Metadata = {
  title: "Admin · Mystery codes",
};

export default async function AdminCodesPage() {
  await requireAdmin();
  const codes = await tryGet<MysteryCode[]>("/api/mystery-code/list");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Mystery codes</h1>
      <CodesManager initial={codes ?? []} />
    </div>
  );
}
