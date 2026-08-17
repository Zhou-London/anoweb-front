"use client";

import { useLinkStatus } from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { Spinner } from "@/components/ui";

/** Adds/removes one in-flight chip navigation. A counter rather than a flag:
 * clicking a second chip starts its pending state before the first one's
 * cleanup runs, and a flag would leave the spinner stuck off. */
const Track = createContext<((delta: number) => void) | null>(null);

/**
 * Swaps a list for the route-change spinner while one of its chips is
 * navigating. Paging only changes `?page=`, which stays inside the same route
 * segment, so `app/loading.tsx` never fires the way it does when you switch
 * sections — without this the old page just sits there until the API answers.
 */
export default function PendingList({
  className,
  children,
}: {
  /** Layout classes for the wrapper, which takes the place of the list and
   * the pager as a single child of the page container. */
  className?: string;
  children: ReactNode;
}) {
  const [count, setCount] = useState(0);
  const track = useCallback((delta: number) => setCount((n) => n + delta), []);
  const pending = count > 0;

  return (
    <Track.Provider value={track}>
      {pending && <Spinner />}
      {/* Hidden, not unmounted: the chip that was clicked has to stay mounted
          to keep reporting, and dropping it would zero the count right back. */}
      <div className={pending ? "hidden" : className}>{children}</div>
    </Track.Provider>
  );
}

/**
 * Reports its `<Link>`'s pending state to the enclosing `<PendingList>`.
 * Rendered by every `<Chip>`; chips outside a list find no context and do
 * nothing, so only the ones that reload the list light the spinner.
 */
export function PendingSignal() {
  const { pending } = useLinkStatus();
  const track = useContext(Track);

  useEffect(() => {
    if (!track || !pending) return;
    track(1);
    return () => track(-1);
  }, [pending, track]);

  return null;
}
