"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const YEAR_S = 31_536_000;

// Kept in step with SeenKind in @/lib/seen, which is server-only and so can't
// be imported here.
type SeenKind = "forum" | "blog" | "projects";

/** Records the newest `updated_at` the visitor has opened, in a seen_<kind>
 * cookie, so "New" badges clear once that item has been read — and light up
 * again when it is edited. Works the same for guests and logged-in users; the
 * refresh updates the header immediately. */
export default function MarkSeen({
  kind,
  at,
}: {
  kind: SeenKind;
  at: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const seconds = Math.floor(new Date(at).getTime() / 1000);
    if (!Number.isFinite(seconds)) return;

    const name = `seen_${kind}`;
    const current = Number(
      document.cookie.match(new RegExp(`(?:^|; )${name}=(\\d+)`))?.[1] ?? 0,
    );
    if (seconds > current) {
      document.cookie = `${name}=${seconds}; path=/; max-age=${YEAR_S}; samesite=lax`;
      router.refresh();
    }
  }, [kind, at, router]);

  return null;
}
