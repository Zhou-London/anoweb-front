import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { tryGet } from "@/lib/api/server";
import type { Paged, PostShort, Project } from "@/lib/api/types";
import { Card, EmptyState, SectionTitle } from "@/components/ui";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import MarkSeen from "@/components/MarkSeen";
import Pagination from "@/components/list/Pagination";
import PendingList from "@/components/list/PendingList";
import { buildQuery, PAGE_SIZE, pageParam } from "@/lib/query";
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
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ id }, { page: rawPage }] = await Promise.all([params, searchParams]);
  const numId = Number(id);
  if (!Number.isInteger(numId)) notFound();
  const page = pageParam(rawPage);

  // Discussions keep their newest-activity order — the backend only pages them.
  const [project, paged] = await Promise.all([
    getProject(numId),
    tryGet<Paged<PostShort>>(
      `/api/post/project/${numId}${buildQuery({ page, page_size: PAGE_SIZE })}`,
    ),
  ]);
  if (!project) notFound();

  const posts = paged?.items ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <MarkSeen kind="projects" at={project.updated_at} />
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
        <PendingList>
          {posts.length > 0 ? (
            <div className="space-y-3">
              {posts.map((p) => (
                <Link
                  key={p.id}
                  href={`/forum/${p.id}?from=project`}
                  className="group block"
                >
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

          <div className="mt-4">
            <Pagination
              page={paged?.page ?? page}
              totalPages={paged?.total_pages ?? 0}
              hrefFor={(n) =>
                `/projects/${numId}${buildQuery({ page: n > 1 ? n : undefined })}`
              }
            />
          </div>
        </PendingList>
      </section>
    </div>
  );
}
