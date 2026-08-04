import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Experience } from "@/lib/api/types";
import ExperiencesManager from "@/components/admin/ExperiencesManager";

export const metadata: Metadata = {
  title: "Admin · Experience",
};

export default async function AdminExperiencesPage() {
  await requireAdmin();
  const data = await tryGet<{ experience: Experience[] }>("/api/experience");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Experience</h1>
      <ExperiencesManager initial={data?.experience ?? []} />
    </div>
  );
}
