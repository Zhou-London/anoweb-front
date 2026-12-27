"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import {
  BookOpen,
  Briefcase,
  FolderGit2,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  Megaphone,
  MessagesSquare,
  Sparkles,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import {
  Breadcrumb,
  Breadcrumbs,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarItem,
  SidebarProvider,
  SidebarTrigger,
} from "@nowquant/nqui";

const GROUPS: { title?: string; links: { href: string; label: string; icon: ReactNode }[] }[] = [
  { links: [{ href: "/admin", label: "Overview", icon: <LayoutDashboard /> }] },
  {
    title: "Content",
    links: [
      { href: "/admin/blogs", label: "Blogs", icon: <BookOpen /> },
      { href: "/admin/posts", label: "Forum posts", icon: <MessagesSquare /> },
      { href: "/admin/announcements", label: "Announcements", icon: <Megaphone /> },
      { href: "/admin/projects", label: "Projects", icon: <FolderGit2 /> },
    ],
  },
  {
    title: "Profile",
    links: [
      { href: "/admin/experiences", label: "Experience", icon: <Briefcase /> },
      { href: "/admin/educations", label: "Education", icon: <GraduationCap /> },
      { href: "/admin/skills", label: "Skills", icon: <Sparkles /> },
      { href: "/admin/site-profile", label: "Site profile", icon: <UserRound /> },
    ],
  },
  {
    title: "Community",
    links: [
      { href: "/admin/codes", label: "Mystery codes", icon: <KeyRound /> },
      { href: "/admin/popup", label: "Guest popup", icon: <UserRoundPlus /> },
    ],
  },
];

const LINKS = GROUPS.flatMap((g) => g.links);

/** Console frame for /admin: a sidebar (a drawer below `md`) beside the page,
 * with the trigger and breadcrumb on the page's top row. */
export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/admin" ? pathname === href : pathname.startsWith(href);
  const current = LINKS.find((l) => isActive(l.href));

  return (
    <SidebarProvider defaultWidth={224} minWidth={192} maxWidth={320}>
      <div className="flex items-start gap-8">
        <Sidebar showReopen={false} className="sticky top-16 self-start">
          <SidebarContent>
            {GROUPS.map((group, i) => (
              <SidebarGroup key={group.title ?? i} title={group.title}>
                {group.links.map((link) => (
                  <SidebarItem
                    key={link.href}
                    href={link.href}
                    icon={link.icon}
                    isActive={isActive(link.href)}
                  >
                    {link.label}
                  </SidebarItem>
                ))}
              </SidebarGroup>
            ))}
          </SidebarContent>
        </Sidebar>
        <div className="min-w-0 flex-1 space-y-6">
          <div className="flex items-center gap-2">
            <SidebarTrigger />
            <Breadcrumbs>
              <Breadcrumb href="/admin">Admin</Breadcrumb>
              {current && current.href !== "/admin" && <Breadcrumb>{current.label}</Breadcrumb>}
            </Breadcrumbs>
          </div>
          {children}
        </div>
      </div>
    </SidebarProvider>
  );
}
