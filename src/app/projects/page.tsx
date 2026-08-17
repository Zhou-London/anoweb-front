import type { Metadata } from "next";
import Link from "next/link";
import { tryGet } from "@/lib/api/server";
import { getSeenAt } from "@/lib/seen";
import type { Paged, Project } from "@/lib/api/types";
import { Card, CoverImage, EmptyState, NewBadge } from "@/components/ui";
import Pagination from "@/components/list/Pagination";
import PendingList from "@/components/list/PendingList";
import SortControls, { parseSort } from "@/components/list/SortControls";
import { buildQuery, PAGE_SIZE, pageParam } from "@/lib/query";
import { isFresh } from "@/lib/format";

export const metadata: Metadata = {
  title: "Projects",
  description: "Portfolio projects with development logs.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ sort?: string; order?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const { sort, order } = parseSort(sp.sort, sp.order);
  const page = pageParam(sp.page);

  const [paged, newest, seenAt] = await Promise.all([
    tryGet<Paged<Project>>(
      `/api/project${buildQuery({ sort, order, page, page_size: PAGE_SIZE })}`,
    ),
    // Only one card carries the pill: the newest project. Ask the backend for
    // it rather than scanning the page — under A-Z, or on page 2, the page's
    // own top row is not the newest project. Same URL the header uses, so
    // serverGet's per-render cache serves both from one request.
    tryGet<Paged<Project>>(
      "/api/project?sort=updated&order=desc&page=1&page_size=1",
    ),
    getSeenAt("projects"),
  ]);
  const projects = paged?.items ?? [];

  const newestProject = newest?.items?.[0];
  const freshId =
    newestProject && isFresh(newestProject.updated_at, seenAt)
      ? newestProject.id
      : undefined;

  // Re-sorting restarts at page 1; paging keeps the current sort.
  const listHref = (o: { sort?: string; order?: string; page?: number }) =>
    `/projects${buildQuery({
      sort: o.sort ?? sort,
      order: o.order ?? order,
      page: o.page && o.page > 1 ? o.page : undefined,
    })}`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
        <h1 className="text-3xl font-semibold tracking-tight">Projects</h1>
        <SortControls
          sort={sort}
          order={order}
          hrefFor={(s, d) => listHref({ sort: s, order: d })}
        />
      </div>

      <PendingList className="space-y-8">
        {projects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="group">
                <Card className="h-full transition-colors group-hover:border-accent">
                  {p.image_url && (
                    <CoverImage src={p.image_url} className="mb-4 aspect-video w-full" />
                  )}
                  <h2 className="flex items-center gap-2 font-medium group-hover:text-accent">
                    <span className="min-w-0 truncate">{p.name}</span>
                    {p.id === freshId && <NewBadge />}
                  </h2>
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

        <Pagination
          page={paged?.page ?? page}
          totalPages={paged?.total_pages ?? 0}
          hrefFor={(n) => listHref({ page: n })}
        />
      </PendingList>
    </div>
  );
}
