import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Announcement } from "@/lib/api/types";
import AnnouncementsManager from "@/components/admin/AnnouncementsManager";

export const metadata: Metadata = {
  title: "Admin · Announcements",
};

export default async function AdminAnnouncementsPage() {
  await requireAdmin();
  const data = await tryGet<{ announcements: Announcement[] }>(
    "/api/announcement",
  );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Announcements</h1>
      <AnnouncementsManager initial={data?.announcements ?? []} />
    </div>
  );
}
