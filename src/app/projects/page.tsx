import type { Metadata } from "next";
import { Card, CardBody, EmptyState } from "@nowquant/nqui";
import { tryGet } from "@/lib/api/server";
import { getSeenAt } from "@/lib/seen";
import type { Paged, Project } from "@/lib/api/types";
import { CoverImage, NewChip, PageTitle } from "@/components/ui";
import Pager from "@/components/list/Pager";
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

  return (
    <div className="space-y-8">
      <PageTitle
        actions={
          <SortControls
            sort={sort}
            order={order}
            // Re-sorting restarts at page 1.
            hrefFor={(s, d) => `/projects${buildQuery({ sort: s, order: d })}`}
          />
        }
      >
        Projects
      </PageTitle>

      <PendingList className="space-y-8">
        {projects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {projects.map((p) => (
              <Card key={p.id} href={`/projects/${p.id}`}>
                {p.image_url && <CoverImage src={p.image_url} className="aspect-video w-full" />}
                <CardBody>
                  <h2 className="flex items-center gap-2 text-base font-medium">
                    <span className="min-w-0 truncate">{p.name}</span>
                    {p.id === freshId && <NewChip />}
                  </h2>
                  <p className="mt-1 line-clamp-3 text-sm text-muted">{p.description}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="No projects yet" />
        )}

        <Pager
          page={paged?.page ?? page}
          totalPages={paged?.total_pages ?? 0}
          path="/projects"
          query={{ sort, order }}
        />
      </PendingList>
    </div>
  );
}
