import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { GuestPopupConfig } from "@/lib/api/types";
import PopupManager from "@/components/admin/PopupManager";

export const metadata: Metadata = {
  title: "Admin · Guest popup",
};

export default async function AdminPopupPage() {
  await requireAdmin();
  const [configs, active] = await Promise.all([
    tryGet<GuestPopupConfig[]>("/api/guest-popup/list"),
    tryGet<GuestPopupConfig>("/api/guest-popup/active"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Guest popup</h1>
      <PopupManager initial={configs ?? []} activeId={active?.id ?? null} />
    </div>
  );
}
