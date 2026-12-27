import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { MysteryCode } from "@/lib/api/types";
import CodesManager from "@/components/admin/CodesManager";

export const metadata: Metadata = {
  title: "Admin · Mystery codes",
};

export default async function AdminCodesManagerPage() {
  await requireAdmin();
  const codes = await tryGet<MysteryCode[]>("/api/mystery-code/list");
  return <CodesManager initial={codes ?? []} />;
}
