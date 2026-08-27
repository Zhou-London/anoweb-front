"use client";

import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api/client";
import type { ResumeStats } from "@/lib/api/types";
import { buttonStyles } from "@/components/ui";
import { formatCount } from "@/lib/format";

// How long the "Downloading…" notice stays up. The PDF comes from Drive, so
// there is no completion event to wait for; the window also keeps a
// double-click from counting as two downloads.
const NOTICE_MS = 4000;

/** Hero call to action: links to the CV, records the download and shows the
 * running count. The anchor navigates as usual — the request only counts. */
export default function ResumeButton({
  href,
  downloads,
}: {
  href: string;
  /** Server-rendered count; null hides it (backend didn't answer). */
  downloads: number | null;
}) {
  const [count, setCount] = useState(downloads);
  const [downloading, setDownloading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onClick() {
    if (downloading) return;
    setDownloading(true);
    timer.current = setTimeout(() => setDownloading(false), NOTICE_MS);

    // Count optimistically, then settle on the server's number — the owner's
    // own downloads come back uncounted.
    setCount((n) => (n === null ? n : n + 1));
    api<ResumeStats>("/api/resume/download", { method: "POST" })
      .then((s) => setCount(s.downloads))
      .catch(() => setCount((n) => (n === null ? n : n - 1)));
  }

  return (
    <span className="relative inline-flex">
      <span
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2"
      >
        {downloading && (
          <span className="animate-fade-up block whitespace-nowrap rounded-lg border border-border bg-bg px-3 py-1.5 text-xs text-fg shadow-md">
            Downloading…
          </span>
        )}
      </span>
      <a href={href} onClick={onClick} className={buttonStyles.primary}>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M12 4v11" />
          <path d="M7 10l5 5 5-5" />
          <path d="M5 20h14" />
        </svg>
        Download CV
        {count !== null && (
          <span className="rounded-full bg-accent-fg/20 px-2 text-xs leading-5">
            {formatCount(count)}
            <span className="sr-only"> downloads</span>
          </span>
        )}
      </a>
    </span>
  );
}
