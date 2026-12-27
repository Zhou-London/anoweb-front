import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { Breadcrumb, Breadcrumbs, CardRow, CardStack, EmptyState } from "@nowquant/nqui";
import { tryGet } from "@/lib/api/server";
import type { Paged, PostShort, Project } from "@/lib/api/types";
import { CoverImage, LinkButton, SectionTitle } from "@/components/ui";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import MarkSeen from "@/components/MarkSeen";
import Pager from "@/components/list/Pager";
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
    <div className="mx-auto max-w-3xl space-y-8">
      <MarkSeen kind="projects" at={project.updated_at} />
      <div className="space-y-4 pt-4">
        <Breadcrumbs>
          <Breadcrumb href="/projects">Projects</Breadcrumb>
          <Breadcrumb>{project.name}</Breadcrumb>
        </Breadcrumbs>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight">{project.name}</h1>
          {project.link && (
            <LinkButton href={project.link} target="_blank" variant="outline" endContent={<ExternalLink />}>
              Visit
            </LinkButton>
          )}
        </div>
        {project.image_url && (
          <CoverImage src={project.image_url} className="w-full rounded-2xl" />
        )}
        <p className="text-base text-muted">{project.description}</p>
      </div>

      <section>
        <SectionTitle
          action={<LinkButton href="/forum/new" size="sm" variant="outline">New discussion</LinkButton>}
        >
          Discussions
        </SectionTitle>
        <PendingList className="space-y-4">
          {posts.length > 0 ? (
            <CardStack gap="sm">
              {posts.map((p) => (
                <CardRow
                  key={p.id}
                  href={`/forum/${p.id}?from=project`}
                  size="sm"
                  title={
                    <span className="flex min-w-0 items-center gap-2">
                      <AuthorAvatar name={p.author_name} photo={p.author_photo} size="xs" />
                      <span className="truncate">{p.name}</span>
                    </span>
                  }
                  endContent={
                    <span className="text-xs text-subtle">
                      {p.author_name && `${p.author_name} · `}
                      {formatDate(p.updated_at)}
                    </span>
                  }
                />
              ))}
            </CardStack>
          ) : (
            <EmptyState
              size="sm"
              title="No discussions yet"
              actions={<LinkButton href="/forum/new" size="sm">Start one</LinkButton>}
            />
          )}

          <Pager
            page={paged?.page ?? page}
            totalPages={paged?.total_pages ?? 0}
            path={`/projects/${numId}`}
          />
        </PendingList>
      </section>
    </div>
  );
}
