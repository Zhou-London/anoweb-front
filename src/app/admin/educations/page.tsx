import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Education } from "@/lib/api/types";
import EducationsManager from "@/components/admin/EducationsManager";

export const metadata: Metadata = {
  title: "Admin · Education",
};

export default async function AdminEducationsPage() {
  await requireAdmin();
  const educations = await tryGet<Education[]>("/api/education");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Education</h1>
      <EducationsManager initial={educations ?? []} />
    </div>
  );
}
