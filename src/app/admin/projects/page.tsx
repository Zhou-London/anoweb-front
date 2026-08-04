import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Project } from "@/lib/api/types";
import ProjectsManager from "@/components/admin/ProjectsManager";

export const metadata: Metadata = {
  title: "Admin · Projects",
};

export default async function AdminProjectsPage() {
  await requireAdmin();
  const projects = await tryGet<Project[]>("/api/project");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
      <ProjectsManager initial={projects ?? []} />
    </div>
  );
}
