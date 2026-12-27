import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Clock, Flame } from "lucide-react";
import { Avatar, Card, CardBody, Chip, KpiCard } from "@nowquant/nqui";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import { SectionTitle } from "@/components/ui";
import { formatDate } from "@/lib/format";
import ProfileSettings from "@/components/dashboard/ProfileSettings";
import MysteryCodeForm from "@/components/dashboard/MysteryCodeForm";
import AccountActions from "@/components/dashboard/AccountActions";
import ApiTokens from "@/components/dashboard/ApiTokens";
import type { ApiToken } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default async function DashboardPage() {
  const me = await getCurrentUser();
  if (!me) redirect("/login?next=/dashboard");

  const [streak, hours, tokens] = await Promise.all([
    tryGet<{ streak: number }>("/api/statistics/streak"),
    tryGet<{ total_hours: number }>("/api/tracking/user-hours"),
    me.is_admin ? tryGet<{ tokens: ApiToken[] }>("/api/auth/tokens") : null,
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="flex items-center gap-4 pt-4">
        <Avatar src={me.profile_photo || undefined} name={me.username} size="xl" />
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <span className="truncate">{me.username}</span>
            {me.is_admin && (
              <Chip color="primary" size="sm">
                Admin
              </Chip>
            )}
          </h1>
          <p className="truncate text-sm text-muted">
            {me.email} · joined {formatDate(me.created_at)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <KpiCard label="Current streak" value={`${streak?.streak ?? 0} days`} icon={<Flame />} />
        <KpiCard
          label="Time on site"
          value={`${(hours?.total_hours ?? 0).toFixed(1)} h`}
          icon={<Clock />}
        />
      </div>

      <section>
        <SectionTitle>Profile</SectionTitle>
        <Card>
          <CardBody>
            <ProfileSettings initialBio={me.bio} />
          </CardBody>
        </Card>
      </section>

      {!me.is_admin && (
        <section>
          <SectionTitle>Mystery code</SectionTitle>
          <Card>
            <CardBody>
              <MysteryCodeForm />
            </CardBody>
          </Card>
        </section>
      )}

      {me.is_admin && (
        <section>
          <SectionTitle>API tokens</SectionTitle>
          <Card>
            <CardBody>
              {/* Expired connector tokens are noise; revoked ones are filtered in the component. */}
              <ApiTokens
                initial={(tokens?.tokens ?? []).filter(
                  (t) => !t.expires_at || new Date(t.expires_at) > new Date(),
                )}
              />
            </CardBody>
          </Card>
        </section>
      )}

      <section>
        <SectionTitle>Account</SectionTitle>
        <Card>
          <CardBody>
            <AccountActions />
          </CardBody>
        </Card>
      </section>
    </div>
  );
}
