import type { Metadata } from "next";
import Link from "next/link";
import { tryGet } from "@/lib/api/server";
import type { Post, Project } from "@/lib/api/types";
import { Badge, Card, EmptyState, LinkButton } from "@/components/ui";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Forum",
  description: "Community discussions around projects.",
  alternates: { canonical: "/forum" },
};

export default async function ForumPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const { project: projectFilter } = await searchParams;
  const [posts, projects] = await Promise.all([
    tryGet<Post[]>("/api/post"),
    tryGet<Project[]>("/api/project"),
  ]);
  const projectName = new Map((projects ?? []).map((p) => [p.id, p.name]));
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
          <Link
            href="/forum"
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              filterId === null
                ? "border-accent bg-accent-soft text-accent"
                : "border-border text-muted hover:text-fg"
            }`}
          >
            All
          </Link>
          <Link
            href="/forum?project=0"
            className={`rounded-full border px-3 py-1 text-sm transition-colors ${
              filterId === 0
                ? "border-accent bg-accent-soft text-accent"
                : "border-border text-muted hover:text-fg"
            }`}
          >
            General
          </Link>
          {projects!.map((p) => (
            <Link
              key={p.id}
              href={`/forum?project=${p.id}`}
              className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                filterId === p.id
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-border text-muted hover:text-fg"
              }`}
            >
              {p.name}
            </Link>
          ))}
        </div>
      )}

      {threads.length > 0 ? (
        <div className="space-y-3">
          {threads.map((t) => (
            <Link key={t.id} href={`/forum/${t.id}`} className="group block">
              <Card className="flex gap-3 !p-4 transition-colors group-hover:border-accent">
                <AuthorAvatar
                  name={t.author_name}
                  photo={t.author_photo}
                  size={36}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium group-hover:text-accent">
                      {t.name}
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
                      <Badge>General</Badge>
                    )}
                    {t.author_name && (
                      <span className="shrink-0 text-xs text-muted">
                        {t.author_name}
                      </span>
                    )}
                    <span className="line-clamp-1 text-sm text-muted">
                      {t.content_md.replace(/[#*_>`]/g, "").slice(0, 140)}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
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
