"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { ToggleButton } from "@nowquant/nqui";
import { useNavigate } from "@/components/Providers";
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
  const navigate = useNavigate();
  const [state, setState] = useState({ hasLiked, likesCount });
  const [busy, setBusy] = useState(false);

  const toggle = async () => {
    if (!isAuthenticated) {
      navigate("/login");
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
    <ToggleButton
      variant="outline"
      color="primary"
      radius="full"
      isSelected={state.hasLiked}
      onChange={toggle}
      isDisabled={busy}
      aria-label={state.hasLiked ? "Unlike" : "Like"}
    >
      <Heart className={state.hasLiked ? "fill-current" : undefined} />
      <span className="numeric">{formatCount(state.likesCount)}</span>
    </ToggleButton>
  );
}
