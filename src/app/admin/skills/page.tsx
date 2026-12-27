import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { CoreSkill } from "@/lib/api/types";
import SkillsManager from "@/components/admin/SkillsManager";

export const metadata: Metadata = {
  title: "Admin · Skills",
};

export default async function AdminSkillsManagerPage() {
  await requireAdmin();
  const skills = await tryGet<CoreSkill[]>("/api/core-skill");
  return <SkillsManager initial={skills ?? []} />;
}
