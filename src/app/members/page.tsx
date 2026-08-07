import type { Metadata } from "next";
import { tryGet } from "@/lib/api/server";
import { Avatar, Card, EmptyState } from "@/components/ui";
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
      <h1 className="pt-4 text-3xl font-semibold tracking-tight">Members</h1>

      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["Members", formatCount(stats.total_users)],
            ["Visitors", formatCount(stats.unique_visitors_ever)],
            ["Active today", formatCount(stats.active_users_today)],
            ["Hours together", stats.total_hours.toFixed(0)],
          ].map(([label, value]) => (
            <Card key={label} className="!p-4 text-center">
              <p className="text-2xl font-semibold">{value}</p>
              <p className="mt-1 text-xs text-muted">{label}</p>
            </Card>
          ))}
        </div>
      )}

      {members && members.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <Card
              key={m.id}
              id={`member-${m.id}`}
              className="flex scroll-mt-20 items-center gap-4 !p-4"
            >
              <Avatar src={m.profile_photo} name={m.username} size={44} />
              <div className="min-w-0">
                <p className="truncate font-medium">{m.username}</p>
                <p className="truncate text-sm text-muted">
                  {m.bio || `Joined ${formatDate(m.created_at)}`}
                </p>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState>No members yet.</EmptyState>
      )}
    </div>
  );
}
