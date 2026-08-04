import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { CoreSkill } from "@/lib/api/types";
import SkillsManager from "@/components/admin/SkillsManager";

export const metadata: Metadata = {
  title: "Admin · Skills",
};

export default async function AdminSkillsPage() {
  await requireAdmin();
  const skills = await tryGet<CoreSkill[]>("/api/core-skill");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Skills</h1>
      <SkillsManager initial={skills ?? []} />
    </div>
  );
}
