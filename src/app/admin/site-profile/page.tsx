import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Profile } from "@/lib/api/types";
import { Card } from "@/components/ui";
import SiteProfileForm from "@/components/admin/SiteProfileForm";

export const metadata: Metadata = {
  title: "Admin · Site profile",
};

export default async function AdminSiteProfilePage() {
  await requireAdmin();
  const profile = await tryGet<Profile>("/api/profile");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Site profile</h1>
      <Card>
        <SiteProfileForm initial={profile} />
      </Card>
    </div>
  );
}
