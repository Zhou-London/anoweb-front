import Link from "next/link";
import type { ReactNode } from "react";
import { PendingSignal } from "./PendingList";

/** Pill-shaped link shared by the list filters, sort controls and pager. */
export default function Chip({
  href,
  active = false,
  activeClass = "border-accent bg-accent-soft text-accent",
  ariaLabel,
  ariaCurrent,
  children,
}: {
  href: string;
  active?: boolean;
  activeClass?: string;
  ariaLabel?: string;
  ariaCurrent?: "page" | "true";
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      className={`rounded-full border px-3 py-1 text-sm transition-colors ${
        active ? activeClass : "border-border text-muted hover:text-fg"
      }`}
    >
      {children}
      {/* Renders nothing; tells an enclosing <PendingList> this chip is mid-
          navigation so the list can show its loading state. */}
      <PendingSignal />
    </Link>
  );
}
