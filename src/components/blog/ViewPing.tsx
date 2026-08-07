"use client";

import { useEffect } from "react";

// Fire-and-forget view counter, once per mount. The backend dedupes per
// visitor and ignores admin visits.
export default function ViewPing({ blogId }: { blogId: number }) {
  useEffect(() => {
    fetch(`/api/blog/${blogId}/view`, { method: "POST" }).catch(() => {});
  }, [blogId]);
  return null;
}
