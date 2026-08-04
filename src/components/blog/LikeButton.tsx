"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { formatCount } from "@/lib/format";

export default function LikeButton({
  blogId,
  hasLiked,
  likesCount,
  isAuthenticated,
}: {
  blogId: number;
  hasLiked: boolean;
  likesCount: number;
  isAuthenticated: boolean;
}) {
  const router = useRouter();
  const [state, setState] = useState({ hasLiked, likesCount });
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    setBusy(true);
    try {
      const res = await api<{ has_liked: boolean; likes_count: number }>(
        `/api/blog/${blogId}/like`,
        { method: "POST" },
      );
      setState({ hasLiked: res.has_liked, likesCount: res.likes_count });
    } catch {
      // leave state as-is
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={state.hasLiked}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors disabled:opacity-50 ${
        state.hasLiked
          ? "border-accent bg-accent-soft text-accent"
          : "border-border text-muted hover:border-accent hover:text-accent"
      }`}
    >
      <span aria-hidden>{state.hasLiked ? "♥" : "♡"}</span>
      {formatCount(state.likesCount)}
    </button>
  );
}
