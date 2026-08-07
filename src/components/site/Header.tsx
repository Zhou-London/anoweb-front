import Link from "next/link";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import type { BlogShort, Post } from "@/lib/api/types";
import { newestWithin } from "@/lib/format";
import { getSeenId } from "@/lib/seen";
import { Avatar, NewBadge } from "@/components/ui";
import MobileNav from "@/components/site/MobileNav";

const nav = [
  { href: "/blog", label: "Blog" },
  { href: "/forum", label: "Forum" },
  { href: "/projects", label: "Projects" },
  { href: "/announcements", label: "Announcements" },
  { href: "/members", label: "Members" },
];

export default async function Header() {
  const [me, recentBlogs, latestPost, seenBlog, seenForum] = await Promise.all([
    getCurrentUser(),
    tryGet<BlogShort[]>("/api/blog/recent"),
    tryGet<Post>("/api/post/latest"),
    getSeenId("blog"),
    getSeenId("forum"),
  ]);
  // Mirrors the per-list "New" badge: lit while the newest item is under
  // 3 days old and hasn't been opened yet (seen_* cookie via <MarkSeen>).
  const freshBlog = newestWithin(recentBlogs ?? []);
  const freshPost = newestWithin(latestPost ? [latestPost] : []);
  const fresh: Record<string, boolean> = {
    "/blog": !!freshBlog && freshBlog.id > seenBlog,
    "/forum": !!freshPost && freshPost.id > seenForum,
  };

  const menuItems = [
    ...nav.map((item) => ({ ...item, fresh: fresh[item.href] })),
    ...(me?.is_admin ? [{ href: "/admin", label: "Admin" }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
        <Link href="/" className="text-base font-semibold tracking-tight">
          zhou<span className="text-accent">.</span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              {item.label}
              {fresh[item.href] && <NewBadge />}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {me ? (
            <>
              {me.is_admin && (
                <Link
                  href="/admin"
                  className="hidden rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg md:block"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-surface-2"
              >
                <Avatar src={me.profile_photo} name={me.username} size={28} />
                <span className="max-w-32 truncate text-sm font-medium">
                  {me.username}
                </span>
              </Link>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-fg transition-colors hover:bg-accent-strong"
              >
                Join
              </Link>
            </>
          )}
          <MobileNav items={menuItems} />
        </div>
      </div>
    </header>
  );
}
