import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Project } from "@/lib/api/types";
import ProjectsManager from "@/components/admin/ProjectsManager";

export const metadata: Metadata = {
  title: "Admin · Projects",
};

export default async function AdminProjectsManagerPage() {
  await requireAdmin();
  const projects = await tryGet<Project[]>("/api/project");
  return <ProjectsManager initial={projects ?? []} />;
}
