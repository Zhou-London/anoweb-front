import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import { Avatar, Badge, Card, SectionTitle } from "@/components/ui";
import { formatDate } from "@/lib/format";
import ProfileSettings from "@/components/dashboard/ProfileSettings";
import MysteryCodeForm from "@/components/dashboard/MysteryCodeForm";
import AccountActions from "@/components/dashboard/AccountActions";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default async function DashboardPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/login?next=/dashboard");

  const [streak, hours] = await Promise.all([
    tryGet<{ streak: number }>("/api/statistics/streak"),
    tryGet<{ total_hours: number }>("/api/tracking/user-hours"),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div className="flex items-center gap-4 pt-4">
        <Avatar src={me.profile_photo} name={me.username} size={56} />
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            {me.username}
            {me.is_admin && <Badge>Admin</Badge>}
          </h1>
          <p className="text-sm text-muted">
            {me.email} · joined {formatDate(me.created_at)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card className="!p-4 text-center">
          <p className="text-2xl font-semibold">{streak?.streak ?? 0} days</p>
          <p className="mt-1 text-xs text-muted">Current streak</p>
        </Card>
        <Card className="!p-4 text-center">
          <p className="text-2xl font-semibold">
            {(hours?.total_hours ?? 0).toFixed(1)} h
          </p>
          <p className="mt-1 text-xs text-muted">Time on site</p>
        </Card>
      </div>

      <section>
        <SectionTitle>Profile</SectionTitle>
        <Card>
          <ProfileSettings initialBio={me.bio} />
        </Card>
      </section>

      {!me.is_admin && (
        <section>
          <SectionTitle>Mystery code</SectionTitle>
          <Card>
            <MysteryCodeForm />
          </Card>
        </section>
      )}

      <section>
        <SectionTitle>Account</SectionTitle>
        <Card>
          <AccountActions />
        </Card>
      </section>
    </div>
  );
}
