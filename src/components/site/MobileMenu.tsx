"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  BookOpen,
  FolderGit2,
  House,
  LogIn,
  Megaphone,
  Menu as MenuIcon,
  MessagesSquare,
  Shield,
  UserRound,
  UserRoundPlus,
  Users,
} from "lucide-react";
import {
  IconButton,
  Menu,
  MenuItem,
  MenuSection,
  MenuSeparator,
  MenuTrigger,
  StatusDot,
} from "@nowquant/nqui";
import { isActivePath } from "@/components/site/SiteNav";

const ICONS: Record<string, ReactNode> = {
  "/": <House />,
  "/blog": <BookOpen />,
  "/forum": <MessagesSquare />,
  "/projects": <FolderGit2 />,
  "/announcements": <Megaphone />,
  "/members": <Users />,
  "/admin": <Shield />,
};

/** Phone navigation: one button in the navbar that drops down a menu with
 * every section and the account links. From `md` up the navbar shows the
 * sections inline and this renders nothing. */
export default function MobileMenu({
  items,
  me,
  fresh,
}: {
  items: { href: string; label: string }[];
  me: { username: string; isAdmin: boolean } | null;
  fresh: Record<string, boolean>;
}) {
  const pathname = usePathname();
  const sections = [{ href: "/", label: "Home" }, ...items];
  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : isActivePath(pathname, href);

  return (
    <MenuTrigger>
      <IconButton aria-label="Menu" size="sm" className="md:hidden">
        <MenuIcon />
      </IconButton>
      <Menu aria-label="Menu" popoverProps={{ placement: "bottom end" }} className="min-w-56">
        <MenuSection title="Sections">
          {sections.map((item) => (
            <MenuItem
              key={item.href}
              id={item.href}
              href={item.href}
              icon={ICONS[item.href]}
              className={isCurrent(item.href) ? "font-semibold" : undefined}
            >
              {item.label}
              {fresh[item.href] && <StatusDot color="primary" size="sm" aria-label="New" />}
            </MenuItem>
          ))}
        </MenuSection>
        <MenuSeparator />
        <MenuSection title="Account">
          {me ? (
            <MenuItem id="/dashboard" href="/dashboard" icon={<UserRound />}>
              {me.username}
            </MenuItem>
          ) : (
            <>
              <MenuItem id="/login" href="/login" icon={<LogIn />}>
                Sign in
              </MenuItem>
              <MenuItem id="/register" href="/register" icon={<UserRoundPlus />}>
                Join
              </MenuItem>
            </>
          )}
        </MenuSection>
      </Menu>
    </MenuTrigger>
  );
}
