import Link from "next/link";
import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <div id={id} className={`rounded-2xl border border-border bg-bg p-6 ${className}`}>
      {children}
    </div>
  );
}

export function SectionTitle({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-baseline justify-between">
      <h2 className="text-xl font-semibold">{children}</h2>
      {action}
    </div>
  );
}

/** Tag color variants — add a line here for each new content category. */
const badgeTones = {
  accent: "bg-accent-soft text-accent",
  success: "bg-success-soft text-success",
  neutral: "bg-surface-2 text-muted",
};

export type BadgeTone = keyof typeof badgeTones;

export function Badge({
  children,
  tone = "accent",
}: {
  children: ReactNode;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

/** Accent "New" pill for freshly published content. */
export function NewBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full bg-accent px-1.5 py-px text-[10px] font-medium leading-4 text-accent-fg ${className}`}
    >
      New
    </span>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border py-12 text-center text-sm text-muted">
      {children}
    </div>
  );
}

export function Avatar({
  src,
  name,
  size = 32,
}: {
  src?: string;
  name: string;
  size?: number;
}) {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        loading="lazy"
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="inline-flex items-center justify-center rounded-full bg-accent text-accent-fg font-medium select-none"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      aria-hidden
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}

/** Cover image scaled to fill its frame. */
export function CoverImage({
  src,
  className = "",
}: {
  src: string;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden rounded-lg bg-surface-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        loading="lazy"
        className="h-full w-full object-cover"
      />
    </div>
  );
}

/** The loading spinner — route-level `loading.tsx` and in-place list loads
 * share it so a page change looks like a section change. */
export function Spinner() {
  return (
    <div className="flex justify-center py-24" role="status" aria-label="Loading">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-accent" />
    </div>
  );
}

/** Placeholder blocks shown while an article-style page loads. */
export function ArticleSkeleton({ cover = false }: { cover?: boolean }) {
  return (
    <div
      className="mx-auto max-w-3xl animate-pulse pt-4"
      role="status"
      aria-label="Loading"
    >
      <div className="h-4 w-16 rounded bg-surface-2" />
      <div className="mt-3 h-8 w-3/4 rounded bg-surface-2" />
      <div className="mt-4 h-4 w-44 rounded bg-surface-2" />
      {cover && <div className="mt-6 aspect-video w-full rounded-2xl bg-surface-2" />}
      <div className="mt-8 space-y-3">
        <div className="h-4 w-full rounded bg-surface-2" />
        <div className="h-4 w-full rounded bg-surface-2" />
        <div className="h-4 w-5/6 rounded bg-surface-2" />
        <div className="h-4 w-2/3 rounded bg-surface-2" />
      </div>
    </div>
  );
}

const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none";

export const buttonStyles = {
  primary: `${buttonBase} bg-accent text-accent-fg hover:bg-accent-strong px-5 h-10`,
  secondary: `${buttonBase} border border-border text-accent hover:bg-accent-soft px-5 h-10`,
  ghost: `${buttonBase} text-accent hover:bg-accent-soft px-4 h-9`,
  danger: `${buttonBase} border border-border text-danger hover:bg-surface-2 px-5 h-10`,
};

export function LinkButton({
  href,
  variant = "primary",
  children,
}: {
  href: string;
  variant?: keyof typeof buttonStyles;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={buttonStyles[variant]}>
      {children}
    </Link>
  );
}
