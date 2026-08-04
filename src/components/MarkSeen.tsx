"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const YEAR_S = 31_536_000;

/** Records the highest viewed item id in a seen_<kind> cookie so "New"
 * badges clear once the newest item has been opened. Works the same for
 * guests and logged-in users; the refresh updates the header immediately. */
export default function MarkSeen({
  kind,
  id,
}: {
  kind: "forum" | "blog";
  id: number;
}) {
  const router = useRouter();

  useEffect(() => {
    const name = `seen_${kind}`;
    const current = Number(
      document.cookie.match(new RegExp(`(?:^|; )${name}=(\\d+)`))?.[1] ?? 0,
    );
    if (id > current) {
      document.cookie = `${name}=${id}; path=/; max-age=${YEAR_S}; samesite=lax`;
      router.refresh();
    }
  }, [kind, id, router]);

  return null;
}
