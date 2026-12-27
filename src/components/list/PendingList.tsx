"use client";

import type { ReactNode } from "react";
import { Spinner } from "@nowquant/nqui";
import { useNavigationPending } from "@/components/Providers";

/**
 * Swaps a list for a spinner while a navigation started by an NQUI link or the
 * pager is in flight. Paging and filtering only change the query string, which
 * stays inside the same route segment, so `app/loading.tsx` never fires the
 * way it does when you switch sections.
 */
export default function PendingList({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const pending = useNavigationPending();
  return (
    <>
      {pending && (
        <div className="flex justify-center py-16" role="status" aria-label="Loading">
          <Spinner size="lg" color="muted" />
        </div>
      )}
      {/* Hidden, not unmounted, so the list keeps its DOM state. */}
      <div className={pending ? "hidden" : className}>{children}</div>
    </>
  );
}
