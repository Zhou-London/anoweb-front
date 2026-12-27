import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Card, Chip, EmptyState } from "@nowquant/nqui";
import { tryGet } from "@/lib/api/server";
import { getSeenAt } from "@/lib/seen";
import type { Paged, Post, Project } from "@/lib/api/types";
import { CoverImage, LinkButton, NewChip, PageTitle } from "@/components/ui";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import LinkTabs from "@/components/list/LinkTabs";
import Pager from "@/components/list/Pager";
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
  }) =>
    `/forum${buildQuery({
      project: o.project === undefined ? filterId : o.project,
      sort: o.sort ?? sort,
      order: o.order ?? order,
    })}`;

  return (
    <div className="space-y-8">
      <PageTitle
        actions={
          <>
            <SortControls
              sort={sort}
              order={order}
              hrefFor={(s, d) => listHref({ sort: s, order: d })}
            />
            <LinkButton href="/forum/new" color="primary" startContent={<Plus />}>
              New discussion
            </LinkButton>
          </>
        }
        tabs={
          (projects?.length ?? 0) > 0 ? (
            <LinkTabs
              label="Topic"
              selected={filterId === null ? "all" : String(filterId)}
              items={[
                { id: "all", href: listHref({ project: null }), label: "All" },
                { id: "0", href: listHref({ project: 0 }), label: "General" },
                ...projects!.map((p) => ({
                  id: String(p.id),
                  href: listHref({ project: p.id }),
                  label: p.name,
                })),
              ]}
            />
          ) : undefined
        }
      >
        Forum
      </PageTitle>

      <PendingList className="space-y-8">
        {threads.length > 0 ? (
          <div className="space-y-2">
            {threads.map((t) => {
              const cover = firstImageUrl(t.content_md, t.format);
              return (
                <Card key={t.id} href={`/forum/${t.id}`} className="flex-row gap-4 p-4">
                  <AuthorAvatar name={t.author_name} photo={t.author_photo} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-base font-medium">{t.name}</span>
                        {t.id === freshId && <NewChip />}
                      </span>
                      <span className="text-xs text-subtle">{formatDate(t.updated_at)}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      {t.parent_type === "project" && projectName.has(t.parent_id) ? (
                        <Chip color="primary" size="sm">
                          {projectName.get(t.parent_id)}
                        </Chip>
                      ) : (
                        <Chip color="success" size="sm">
                          General
                        </Chip>
                      )}
                      {t.author_name && (
                        <span className="shrink-0 text-xs text-muted">{t.author_name}</span>
                      )}
                      <span className="line-clamp-1 text-sm text-muted">
                        {contentSnippet(t.content_md, t.format)}
                      </span>
                    </div>
                  </div>
                  {cover && (
                    <CoverImage
                      src={cover}
                      className="hidden h-14 w-20 shrink-0 self-center rounded-lg border border-border sm:block"
                    />
                  )}
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No discussions yet"
            actions={<LinkButton href="/forum/new">Start the first one</LinkButton>}
          />
        )}

        <Pager
          page={paged?.page ?? page}
          totalPages={paged?.total_pages ?? 0}
          path="/forum"
          query={{ project: filterId, sort, order }}
        />
      </PendingList>
    </div>
  );
}
