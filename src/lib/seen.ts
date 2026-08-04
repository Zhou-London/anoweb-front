import "server-only";
import { cookies } from "next/headers";

/** Highest item id the visitor has opened, from the seen_<kind> cookie set
 * by <MarkSeen>. Ids are auto-increment, so newest.id > seen means unseen. */
export async function getSeenId(kind: "forum" | "blog"): Promise<number> {
  const store = await cookies();
  const value = Number(store.get(`seen_${kind}`)?.value);
  return Number.isFinite(value) && value > 0 ? value : 0;
}
