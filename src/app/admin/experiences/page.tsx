import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Experience } from "@/lib/api/types";
import ExperiencesManager from "@/components/admin/ExperiencesManager";

export const metadata: Metadata = {
  title: "Admin · Experience",
};

export default async function AdminExperiencesManagerPage() {
  await requireAdmin();
  const data = await tryGet<{ experience: Experience[] }>("/api/experience");
  return <ExperiencesManager initial={data?.experience ?? []} />;
}
