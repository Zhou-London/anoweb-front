import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Announcement } from "@/lib/api/types";
import AnnouncementsManager from "@/components/admin/AnnouncementsManager";

export const metadata: Metadata = {
  title: "Admin · Announcements",
};

export default async function AdminAnnouncementsManagerPage() {
  await requireAdmin();
  const data = await tryGet<{ announcements: Announcement[] }>("/api/announcement");
  return <AnnouncementsManager initial={data?.announcements ?? []} />;
}
