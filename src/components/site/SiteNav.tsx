"use client";

import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import {
  Avatar,
  IconButton,
  Link,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  StatusDot,
  buttonStyles,
  useTheme,
} from "@nowquant/nqui";
import MobileMenu from "@/components/site/MobileMenu";

export const NAV = [
  { href: "/blog", label: "Blog" },
  { href: "/forum", label: "Forum" },
  { href: "/projects", label: "Projects" },
  { href: "/announcements", label: "Announcements" },
  { href: "/members", label: "Members" },
];

export function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  return (
    <IconButton aria-label="Toggle dark mode" size="sm" onPress={toggle}>
      {resolved === "dark" ? <Sun /> : <Moon />}
    </IconButton>
  );
}

export default function SiteNav({
  me,
  fresh,
}: {
  me: { username: string; photo: string; isAdmin: boolean } | null;
  /** Sections with unseen updates, keyed by href. */
  fresh: Record<string, boolean>;
}) {
  const pathname = usePathname();
  const items = me?.isAdmin ? [...NAV, { href: "/admin", label: "Admin" }] : NAV;

  return (
    <Navbar variant="glass" position="sticky">
      <NavbarBrand>
        <Link href="/" variant="foreground" className="text-base font-semibold tracking-tight">
          zhou<span className="text-primary-text">.</span>
        </Link>
      </NavbarBrand>
      <NavbarContent justify="start" aria-label="Sections" className="max-md:hidden">
        {items.map((item) => (
          <NavbarItem
            key={item.href}
            href={item.href}
            isActive={isActivePath(pathname, item.href)}
          >
            {item.label}
            {fresh[item.href] && <StatusDot color="primary" size="sm" aria-label="New" />}
          </NavbarItem>
        ))}
      </NavbarContent>
      <NavbarContent justify="end" aria-label="Account">
        <ThemeToggle />
        {me ? (
          <Link href="/dashboard" variant="foreground" className="gap-2 rounded-full">
            <Avatar src={me.photo || undefined} name={me.username} size="sm" />
            <span className="max-w-32 truncate text-sm font-medium max-sm:hidden">
              {me.username}
            </span>
          </Link>
        ) : (
          <>
            <Link href="/login" variant="muted" className="text-sm font-medium">
              Sign in
            </Link>
            <Link href="/register" className={buttonStyles({ color: "primary", size: "sm" })}>
              Join
            </Link>
          </>
        )}
        <MobileMenu
          items={items}
          me={me ? { username: me.username, isAdmin: me.isAdmin } : null}
          fresh={fresh}
        />
      </NavbarContent>
    </Navbar>
  );
}
