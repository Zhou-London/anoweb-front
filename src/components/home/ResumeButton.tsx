"use client";

import { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Link, buttonStyles, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { ResumeStats } from "@/lib/api/types";
import { formatCount } from "@/lib/format";

// How long the "Downloading…" toast stays up. The PDF comes from Drive, so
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

  function onPress() {
    if (downloading) return;
    setDownloading(true);
    timer.current = setTimeout(() => setDownloading(false), NOTICE_MS);
    toast.info("Downloading CV", undefined, { timeout: NOTICE_MS });

    // Count optimistically, then settle on the server's number — the owner's
    // own downloads come back uncounted.
    setCount((n) => (n === null ? n : n + 1));
    api<ResumeStats>("/api/resume/download", { method: "POST" })
      .then((s) => setCount(s.downloads))
      .catch(() => setCount((n) => (n === null ? n : n - 1)));
  }

  return (
    <Link href={href} onPress={onPress} className={buttonStyles({ color: "primary" })}>
      <Download />
      Download CV
      {count !== null && (
        <span className="numeric text-xs opacity-80">
          {formatCount(count)}
          <span className="sr-only"> downloads</span>
        </span>
      )}
    </Link>
  );
}
