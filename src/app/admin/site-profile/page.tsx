import type { Metadata } from "next";
import { Card, CardBody } from "@nowquant/nqui";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Profile } from "@/lib/api/types";
import SiteProfileForm from "@/components/admin/SiteProfileForm";

export const metadata: Metadata = {
  title: "Admin · Site profile",
};

export default async function AdminSiteProfilePage() {
  await requireAdmin();
  const profile = await tryGet<Profile>("/api/profile");

  return (
    <Card>
      <CardBody>
        <SiteProfileForm initial={profile} />
      </CardBody>
    </Card>
  );
}
