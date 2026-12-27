"use client";

import type { ReactNode } from "react";
import { Chip, Link, PageHeader, buttonStyles } from "@nowquant/nqui";

type ButtonLook = {
  variant?: "solid" | "soft" | "outline" | "ghost" | "link";
  color?: "accent" | "primary" | "neutral" | "success" | "warning" | "error" | "info";
  size?: "xs" | "sm" | "md" | "lg" | "xl";
};

/** An NQUI `Link` dressed with `buttonStyles`: a button that navigates. */
export function LinkButton({
  href,
  target,
  variant,
  color,
  size,
  startContent,
  endContent,
  className,
  children,
}: ButtonLook & {
  href: string;
  target?: string;
  startContent?: ReactNode;
  endContent?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      target={target}
      rel={target === "_blank" ? "noreferrer" : undefined}
      className={buttonStyles({ variant, color, size, className })}
    >
      {startContent}
      {children}
      {endContent}
    </Link>
  );
}

/** Pill for the newest item of a list. */
export function NewChip() {
  return (
    <Chip color="primary" variant="solid" size="sm">
      New
    </Chip>
  );
}

/** Cover image scaled to fill its frame. */
export function CoverImage({ src, className = "" }: { src: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" loading="lazy" className={`object-cover ${className}`} />
  );
}

/** Page title row: the library's `PageHeader` without its own gutters, since
 * the layout's <main> already provides them. */
export function PageTitle({
  children,
  actions,
  tabs,
}: {
  children: ReactNode;
  actions?: ReactNode;
  tabs?: ReactNode;
}) {
  return (
    <PageHeader title={children} actions={actions} tabs={tabs} className="px-0 pt-4 md:px-0" />
  );
}

/** Section heading row with optional link on the right. */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4">
      <h2 className="text-xl font-semibold">{children}</h2>
      {action}
    </div>
  );
}
