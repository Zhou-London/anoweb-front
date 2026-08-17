import type { Metadata } from "next";
import Link from "next/link";
import { tryGet } from "@/lib/api/server";
import { getSeenAt } from "@/lib/seen";
import type { BlogShort, Paged } from "@/lib/api/types";
import { Card, CoverImage, EmptyState, NewBadge } from "@/components/ui";
import Pagination from "@/components/list/Pagination";
import { buildQuery, PAGE_SIZE, pageParam } from "@/lib/query";
import { formatCount, formatDate, isFresh } from "@/lib/format";

export const metadata: Metadata = {
  title: "Blog",
  description: "Articles and write-ups.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: rawPage } = await searchParams;
  const page = pageParam(rawPage);

  const [paged, seenAt] = await Promise.all([
    tryGet<Paged<BlogShort>>(
      `/api/blog${buildQuery({ page, page_size: PAGE_SIZE })}`,
    ),
    getSeenAt("blog"),
  ]);
  const blogs = paged?.items ?? [];

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="pt-4 text-3xl font-semibold tracking-tight">Blog</h1>
      {blogs.length > 0 ? (
        <div className="space-y-4">
          {blogs.map((b) => (
            <Link key={b.id} href={`/blog/${b.id}`} className="group block">
              <Card className="flex gap-5 transition-colors group-hover:border-accent">
                {b.image_url && (
                  <CoverImage
                    src={b.image_url}
                    className="hidden h-24 w-36 shrink-0 sm:block"
                  />
                )}
                <div className="min-w-0">
                  <h2 className="line-clamp-2 text-lg font-medium group-hover:text-accent">
                    {isFresh(b.updated_at, seenAt) && (
                      <NewBadge className="mr-2 align-middle" />
                    )}
                    {b.title}
                  </h2>
                  <p className="mt-2 text-sm text-muted">
                    {formatDate(b.created_at)} · {formatCount(b.views)} views ·{" "}
                    {formatCount(b.likes_count)} likes
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState>No posts yet.</EmptyState>
      )}

      <Pagination
        page={paged?.page ?? page}
        totalPages={paged?.total_pages ?? 0}
        hrefFor={(n) =>
          `/blog${buildQuery({ page: n > 1 ? n : undefined })}`
        }
      />
    </div>
  );
}
