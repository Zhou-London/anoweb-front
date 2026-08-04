import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tryGet } from "@/lib/api/server";
import type { PostShort, Project } from "@/lib/api/types";
import { Card, EmptyState, SectionTitle } from "@/components/ui";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import { formatDate } from "@/lib/format";

// There is no GET /api/project/:id — resolve from the full list.
async function getProject(id: number): Promise<Project | null> {
  const projects = await tryGet<Project[]>("/api/project");
  return projects?.find((p) => p.id === id) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = await getProject(Number(id));
  if (!project) return { title: "Project" };
  return {
    title: project.name,
    description: project.description.slice(0, 160),
    alternates: { canonical: `/projects/${id}` },
    openGraph: project.image_url ? { images: [project.image_url] } : undefined,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isInteger(numId)) notFound();

  const [project, posts] = await Promise.all([
    getProject(numId),
    tryGet<PostShort[]>(`/api/post/project/${numId}`),
  ]);
  if (!project) notFound();

  const sorted = (posts ?? []).sort(
    (a, b) => +new Date(b.updated_at) - +new Date(a.updated_at),
  );

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div className="pt-4">
        <Link href="/projects" className="text-sm text-accent hover:underline">
          ← Projects
        </Link>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          {project.name}
        </h1>
        {project.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image_url}
            alt=""
            className="mt-5 w-full rounded-2xl object-cover"
          />
        )}
        <p className="mt-4 text-muted">{project.description}</p>
        {project.link && (
          <a
            href={project.link}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm text-accent hover:underline"
          >
            Visit project ↗
          </a>
        )}
      </div>

      <section>
        <SectionTitle>Discussions</SectionTitle>
        {sorted.length > 0 ? (
          <div className="space-y-3">
            {sorted.map((p) => (
              <Link key={p.id} href={`/forum/${p.id}`} className="group block">
                <Card className="flex items-center justify-between gap-4 !p-4 transition-colors group-hover:border-accent">
                  <span className="flex min-w-0 items-center gap-3">
                    <AuthorAvatar name={p.author_name} photo={p.author_photo} size={28} />
                    <span className="truncate font-medium group-hover:text-accent">
                      {p.name}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {p.author_name && `${p.author_name} · `}
                    {formatDate(p.updated_at)}
                  </span>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState>
            No discussions yet.{" "}
            <Link href="/forum/new" className="text-accent hover:underline">
              Start one
            </Link>
          </EmptyState>
        )}
      </section>
    </div>
  );
}
