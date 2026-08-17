import "server-only";
import { cookies } from "next/headers";

export type SeenKind = "forum" | "blog" | "projects";

// Watermarks are unix seconds. The earlier scheme stored item ids in the same
// cookies — small integers — so anything below this is a stale id, not a time.
const MIN_TIMESTAMP = 1_000_000_000; // 2001-09-09

/** Newest `updated_at` the visitor has opened for this kind, in unix seconds,
 * from the seen_<kind> cookie written by <MarkSeen>. 0 when nothing is
 * recorded yet. Comparing against updated_at (rather than the id watermark it
 * replaced) is what makes an *edited* item show "New" again. */
export async function getSeenAt(kind: SeenKind): Promise<number> {
  const store = await cookies();
  const value = Number(store.get(`seen_${kind}`)?.value);
  return Number.isFinite(value) && value >= MIN_TIMESTAMP ? value : 0;
}
