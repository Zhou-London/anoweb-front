import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Education } from "@/lib/api/types";
import EducationsManager from "@/components/admin/EducationsManager";

export const metadata: Metadata = {
  title: "Admin · Education",
};

export default async function AdminEducationsManagerPage() {
  await requireAdmin();
  const educations = await tryGet<Education[]>("/api/education");
  return <EducationsManager initial={educations ?? []} />;
}
