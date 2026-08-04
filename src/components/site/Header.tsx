import Link from "next/link";
import { getCurrentUser } from "@/lib/api/server";
import { Avatar } from "@/components/ui";

const nav = [
  { href: "/blog", label: "Blog" },
  { href: "/forum", label: "Forum" },
  { href: "/projects", label: "Projects" },
  { href: "/announcements", label: "Announcements" },
  { href: "/members", label: "Members" },
];

export default async function Header() {
  const me = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4">
        <Link href="/" className="text-base font-semibold tracking-tight">
          zhou<span className="text-accent">.</span>
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto text-sm">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-3 py-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {me ? (
            <>
              {me.is_admin && (
                <Link
                  href="/admin"
                  className="rounded-full px-3 py-1.5 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-fg"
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
        </div>
      </div>
    </header>
  );
}
