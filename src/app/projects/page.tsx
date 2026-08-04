import type { Metadata } from "next";
import Link from "next/link";
import { tryGet } from "@/lib/api/server";
import type { Project } from "@/lib/api/types";
import { Card, CoverImage, EmptyState } from "@/components/ui";

export const metadata: Metadata = {
  title: "Projects",
  description: "Portfolio projects with development logs.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const projects = (await tryGet<Project[]>("/api/project")) ?? [];

  return (
    <div className="space-y-8">
      <h1 className="pt-4 text-3xl font-semibold tracking-tight">Projects</h1>
      {projects.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {projects.map((p) => (
            <Link key={p.id} href={`/projects/${p.id}`} className="group">
              <Card className="h-full transition-colors group-hover:border-accent">
                {p.image_url && (
                  <CoverImage src={p.image_url} className="mb-4 aspect-video w-full" />
                )}
                <h2 className="font-medium group-hover:text-accent">{p.name}</h2>
                <p className="mt-1 line-clamp-3 text-sm text-muted">
                  {p.description}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState>No projects yet.</EmptyState>
      )}
    </div>
  );
}
