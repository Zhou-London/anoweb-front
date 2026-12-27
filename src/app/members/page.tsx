import type { Metadata } from "next";
import { Avatar, Card, EmptyState, KpiCard } from "@nowquant/nqui";
import { tryGet } from "@/lib/api/server";
import { PageTitle } from "@/components/ui";
import { formatCount, formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Members",
  description: "The community around this site.",
  alternates: { canonical: "/members" },
};

interface PublicFan {
  id: number;
  username: string;
  profile_photo: string;
  bio: string;
  created_at: string;
}

interface OverallStats {
  total_users: number;
  unique_visitors_ever: number;
  active_users_today: number;
  total_hours: number;
}

export default async function MembersPage() {
  const [members, stats] = await Promise.all([
    tryGet<PublicFan[]>("/api/user/list"),
    tryGet<OverallStats>("/api/statistics/overall"),
  ]);

  return (
    <div className="space-y-8">
      <PageTitle>Members</PageTitle>

      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <KpiCard size="sm" label="Members" value={formatCount(stats.total_users)} />
          <KpiCard size="sm" label="Visitors" value={formatCount(stats.unique_visitors_ever)} />
          <KpiCard size="sm" label="Active today" value={formatCount(stats.active_users_today)} />
          <KpiCard size="sm" label="Hours together" value={stats.total_hours.toFixed(0)} />
        </div>
      )}

      {members && members.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <Card
              key={m.id}
              id={`member-${m.id}`}
              className="flex-row items-center gap-4 scroll-mt-20 p-4"
            >
              <Avatar src={m.profile_photo || undefined} name={m.username} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-base font-medium">{m.username}</p>
                <p className="truncate text-sm text-muted">
                  {m.bio || `Joined ${formatDate(m.created_at)}`}
                </p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState title="No members yet" />
      )}
    </div>
  );
}
