import type { Metadata } from "next";
import Link from "next/link";
import { tryGet } from "@/lib/api/server";
import { getSeenId } from "@/lib/seen";
import type { BlogShort } from "@/lib/api/types";
import { Card, CoverImage, EmptyState, NewBadge } from "@/components/ui";
import { formatCount, formatDate, newestWithin } from "@/lib/format";

export const metadata: Metadata = {
  title: "Blog",
  description: "Articles and write-ups.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const [blogs, seen] = await Promise.all([
    tryGet<BlogShort[]>("/api/blog").then((b) => b ?? []),
    getSeenId("blog"),
  ]);
  const freshest = newestWithin(blogs);
  const freshId = freshest && freshest.id > seen ? freshest.id : undefined;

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
                    {b.id === freshId && <NewBadge className="mr-2 align-middle" />}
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
    </div>
  );
}
