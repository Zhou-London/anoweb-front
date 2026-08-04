"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/blogs", label: "Blogs" },
  { href: "/admin/posts", label: "Forum posts" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/experiences", label: "Experience" },
  { href: "/admin/educations", label: "Education" },
  { href: "/admin/skills", label: "Skills" },
  { href: "/admin/site-profile", label: "Site profile" },
  { href: "/admin/codes", label: "Mystery codes" },
  { href: "/admin/popup", label: "Guest popup" },
];

export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex gap-1 overflow-x-auto md:w-44 md:shrink-0 md:flex-col md:overflow-visible">
      {LINKS.map(({ href, label }) => {
        const active =
          href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-accent-soft font-medium text-accent"
                : "text-muted hover:bg-surface-2 hover:text-fg"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
