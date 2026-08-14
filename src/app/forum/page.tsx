import type { Metadata } from "next";
import Link from "next/link";
import { tryGet } from "@/lib/api/server";
import { getSeenId } from "@/lib/seen";
import type { Post, Project } from "@/lib/api/types";
import { Badge, Card, EmptyState, LinkButton, NewBadge } from "@/components/ui";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import { firstImageUrl, formatDate, markdownSnippet, newestWithin } from "@/lib/format";

export const metadata: Metadata = {
  title: "Forum",
  description: "Community discussions around projects.",
  alternates: { canonical: "/forum" },
};

function FilterChip({
  href,
  active,
  activeClass = "border-accent bg-accent-soft text-accent",
  children,
}: {
  href: string;
  active: boolean;
  activeClass?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${
        active ? activeClass : "border-border text-muted hover:text-fg"
      }`}
    >
      {children}
    </Link>
  );
}

export default async function ForumPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { project: projectFilter } = await searchParams;
  const [posts, projects, seen] = await Promise.all([
    tryGet<Post[]>("/api/post"),
    tryGet<Project[]>("/api/project"),
    getSeenId("forum"),
  ]);
  const projectName = new Map((projects ?? []).map((p) => [p.id, p.name]));
  const freshest = newestWithin(posts ?? []);
  const freshId = freshest && freshest.id > seen ? freshest.id : undefined;
  // null = all, 0 = general (no project), N = that project's threads.
  const filterId = projectFilter !== undefined ? Number(projectFilter) : null;
  const threads = (posts ?? []).filter((p) => {
    if (filterId === null) return true;
    if (filterId === 0)
      return p.parent_type !== "project" || !projectName.has(p.parent_id);
    return p.parent_type === "project" && p.parent_id === filterId;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <h1 className="text-3xl font-semibold tracking-tight">Forum</h1>
        <LinkButton href="/forum/new">New discussion</LinkButton>
      </div>

      {(projects?.length ?? 0) > 0 && (
        <div className="flex flex-wrap gap-2">
          <FilterChip href="/forum" active={filterId === null}>
            All
          </FilterChip>
          <FilterChip
            href="/forum?project=0"
            active={filterId === 0}
            activeClass="border-success bg-success-soft text-success"
          >
            General
          </FilterChip>
          {projects!.map((p) => (
            <FilterChip
              key={p.id}
              href={`/forum?project=${p.id}`}
              active={filterId === p.id}
            >
              {p.name}
            </FilterChip>
          ))}
        </div>
      )}

      {threads.length > 0 ? (
        <div className="space-y-3">
          {threads.map((t) => {
            const cover = firstImageUrl(t.content_md);
            return (
            <Link key={t.id} href={`/forum/${t.id}`} className="group block">
              <Card className="flex gap-3 !p-4 transition-colors group-hover:border-accent">
                <AuthorAvatar
                  name={t.author_name}
                  photo={t.author_photo}
                  size={36}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate font-medium group-hover:text-accent">
                        {t.name}
                      </span>
                      {t.id === freshId && <NewBadge />}
                    </span>
                    <span className="text-xs text-muted">
                      {formatDate(t.updated_at)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {t.parent_type === "project" &&
                    projectName.has(t.parent_id) ? (
                      <Badge>{projectName.get(t.parent_id)}</Badge>
                    ) : (
                      <Badge tone="success">General</Badge>
                    )}
                    {t.author_name && (
                      <span className="shrink-0 text-xs text-muted">
                        {t.author_name}
                      </span>
                    )}
                    <span className="line-clamp-1 text-sm text-muted">
                      {markdownSnippet(t.content_md)}
                    </span>
                  </div>
                </div>
                {cover && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={cover}
                    alt=""
                    loading="lazy"
                    className="h-14 w-20 shrink-0 self-center rounded-lg border border-border object-cover"
                  />
                )}
              </Card>
            </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState>
          No discussions yet.{" "}
          <Link href="/forum/new" className="text-accent hover:underline">
            Start the first one
          </Link>
        </EmptyState>
      )}
    </div>
  );
}
