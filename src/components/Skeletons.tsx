import { Skeleton, SkeletonText } from "@nowquant/nqui";

/** Placeholder blocks shown while an article-style page loads. */
export function ArticleSkeleton({ cover = false }: { cover?: boolean }) {
  return (
    <div className="mx-auto max-w-3xl space-y-4 pt-4" role="status" aria-label="Loading">
      <Skeleton className="h-4 w-16" />
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-6 w-48" />
      {cover && <Skeleton className="aspect-video w-full rounded-2xl" />}
      <SkeletonText lines={4} className="pt-4" />
    </div>
  );
}
