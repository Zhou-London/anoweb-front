import type { Metadata } from "next";
import Link from "next/link";
import { tryGet } from "@/lib/api/server";
import { getSeenAt } from "@/lib/seen";
import type { Paged, Post, Project } from "@/lib/api/types";
import { Badge, Card, EmptyState, LinkButton, NewBadge } from "@/components/ui";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import Chip from "@/components/list/Chip";
import Pagination from "@/components/list/Pagination";
import PendingList from "@/components/list/PendingList";
import SortControls, {
  parseSort,
  type SortDir,
  type SortKey,
} from "@/components/list/SortControls";
import { buildQuery, PAGE_SIZE, pageParam } from "@/lib/query";
import { contentSnippet, firstImageUrl, formatDate, isFresh } from "@/lib/format";

export const metadata: Metadata = {
  title: "Forum",
  description: "Community discussions around projects.",
  alternates: { canonical: "/forum" },
};

export default async function ForumPage({
  searchParams,
}: {
  searchParams: Promise<{
    project?: string;
    sort?: string;
    order?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const { sort, order } = parseSort(sp.sort, sp.order);
  const page = pageParam(sp.page);

  // null = all, 0 = general (no project), N = that project's threads. The
  // backend applies the filter so the pager counts the right rows.
  const raw = sp.project === undefined ? NaN : Number(sp.project);
  const filterId = Number.isInteger(raw) && raw >= 0 ? raw : null;

  const [paged, newest, projects, seenAt] = await Promise.all([
    tryGet<Paged<Post>>(
      `/api/post${buildQuery({
        project: filterId,
        sort,
        order,
        page,
        page_size: PAGE_SIZE,
      })}`,
    ),
    // Only one thread carries the pill: the newest in this filtered view. Ask
    // the backend for it rather than scanning the page — under A-Z, or on page
    // 2, the page's own top row is not the newest thread.
    tryGet<Paged<Post>>(
      `/api/post${buildQuery({
        project: filterId,
        sort: "updated",
        order: "desc",
        page: 1,
        page_size: 1,
      })}`,
    ),
    tryGet<Project[]>("/api/project"),
    getSeenAt("forum"),
  ]);

  const threads = paged?.items ?? [];
  const projectName = new Map((projects ?? []).map((p) => [p.id, p.name]));

  const newestThread = newest?.items?.[0];
  const freshId =
    newestThread && isFresh(newestThread.updated_at, seenAt)
      ? newestThread.id
      : undefined;

  // Changing the filter or the sort restarts at page 1 — offset 30 of an A-Z
  // list has nothing to do with offset 30 of a by-date list.
  const listHref = (o: {
    project?: number | null;
    sort?: SortKey;
    order?: SortDir;
    page?: number;
  }) =>
    `/forum${buildQuery({
      project: o.project === undefined ? filterId : o.project,
      sort: o.sort ?? sort,
      order: o.order ?? order,
      page: o.page && o.page > 1 ? o.page : undefined,
    })}`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <h1 className="text-3xl font-semibold tracking-tight">Forum</h1>
        <LinkButton href="/forum/new">New discussion</LinkButton>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        {(projects?.length ?? 0) > 0 ? (
          <div className="flex flex-wrap gap-2">
            <Chip href={listHref({ project: null })} active={filterId === null}>
              All
            </Chip>
            <Chip
              href={listHref({ project: 0 })}
              active={filterId === 0}
              activeClass="border-success bg-success-soft text-success"
            >
              General
            </Chip>
            {projects!.map((p) => (
              <Chip
                key={p.id}
                href={listHref({ project: p.id })}
                active={filterId === p.id}
              >
                {p.name}
              </Chip>
            ))}
          </div>
        ) : (
          <span />
        )}
        <SortControls
          sort={sort}
          order={order}
          hrefFor={(s, d) => listHref({ sort: s, order: d })}
        />
      </div>

      <PendingList className="space-y-8">
        {threads.length > 0 ? (
          <div className="space-y-3">
            {threads.map((t) => {
              const cover = firstImageUrl(t.content_md, t.format);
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
                          {contentSnippet(t.content_md, t.format)}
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

        <Pagination
          page={paged?.page ?? page}
          totalPages={paged?.total_pages ?? 0}
          hrefFor={(n) => listHref({ page: n })}
        />
      </PendingList>
    </div>
  );
}
