"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Post } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

// Slim strip that auto-cycles through the latest forum threads.
export default function ForumTicker({ posts }: { posts: Post[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (posts.length < 2) return;
    const timer = setInterval(
      () => setIndex((i) => (i + 1) % posts.length),
      4000,
    );
    return () => clearInterval(timer);
  }, [posts.length]);

  if (posts.length === 0) return null;

  return (
    <div className="flex items-center gap-3 rounded-full border border-border bg-bg px-4 py-2 text-sm">
      <Link
        href="/forum"
        className="shrink-0 rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent transition-colors hover:bg-surface-2"
      >
        Forum
      </Link>
      <div className="relative h-5 min-w-0 flex-1 overflow-hidden">
        {posts.map((p, i) => (
          <Link
            key={p.id}
            href={`/forum/${p.id}`}
            aria-hidden={i !== index}
            tabIndex={i === index ? undefined : -1}
            className={`absolute inset-0 flex items-center gap-2 transition-all duration-500 ${
              i === index ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
            }`}
          >
            <span className="truncate hover:text-accent">{p.name}</span>
            <span className="hidden shrink-0 text-xs text-muted sm:inline">
              {p.author_name} · {formatDate(p.created_at)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
