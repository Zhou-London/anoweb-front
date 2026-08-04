import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { TrackingRecord } from "@/lib/api/types";
import { Card, EmptyState, SectionTitle } from "@/components/ui";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin",
};

interface OverallStats {
  total_users: number;
  unique_visitors_ever: number;
  unique_visitors_24h: number;
  registered_visitors_24h: number;
  guest_visitors_24h: number;
  active_users_today: number;
  total_hours: number;
}

interface HourCount {
  hour: string;
  count: number;
}

interface DateCount {
  date: string;
  count: number;
}

export default async function AdminOverviewPage() {
  await requireAdmin();
  const [overall, signups, daily, records] = await Promise.all([
    tryGet<OverallStats>("/api/statistics/overall"),
    tryGet<HourCount[]>("/api/statistics/users-over-time?hours=48"),
    tryGet<DateCount[]>("/api/statistics/daily-active?days=30"),
    tryGet<TrackingRecord[]>("/api/tracking/records"),
  ]);

  const signupRows = (signups ?? []).filter((r) => r.count > 0);
  const dailyRows = (daily ?? []).filter((r) => r.count > 0);
  const sessions = (records ?? []).slice(0, 20);

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <Stat label="Total users" value={overall?.total_users ?? 0} />
        <Stat label="Visitors ever" value={overall?.unique_visitors_ever ?? 0} />
        <Stat label="Visitors (24h)" value={overall?.unique_visitors_24h ?? 0} />
        <Stat
          label="Registered (24h)"
          value={overall?.registered_visitors_24h ?? 0}
        />
        <Stat label="Guests (24h)" value={overall?.guest_visitors_24h ?? 0} />
        <Stat label="Active today" value={overall?.active_users_today ?? 0} />
        <Stat
          label="Total hours"
          value={(overall?.total_hours ?? 0).toFixed(0)}
        />
      </div>

      <section>
        <SectionTitle>Signups (48h)</SectionTitle>
        {signupRows.length === 0 ? (
          <EmptyState>No signups.</EmptyState>
        ) : (
          <Card className="!p-4">
            <SimpleTable
              head={["Hour", "Count"]}
              rows={signupRows.map((r) => [r.hour, r.count])}
            />
          </Card>
        )}
      </section>

      <section>
        <SectionTitle>Daily active (30d)</SectionTitle>
        {dailyRows.length === 0 ? (
          <EmptyState>No activity.</EmptyState>
        ) : (
          <Card className="!p-4">
            <SimpleTable
              head={["Date", "Count"]}
              rows={dailyRows.map((r) => [formatDate(r.date) || r.date, r.count])}
            />
          </Card>
        )}
      </section>

      <section>
        <SectionTitle>Recent sessions</SectionTitle>
        {sessions.length === 0 ? (
          <EmptyState>No sessions.</EmptyState>
        ) : (
          <Card className="!p-4">
            <SimpleTable
              head={["User", "Started", "Duration"]}
              rows={sessions.map((s) => [
                s.user_id ?? "—",
                formatDate(s.start_time),
                `${(s.duration / 60).toFixed(0)} min`,
              ])}
            />
          </Card>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Card className="!p-4 text-center">
      <p className="text-2xl font-semibold">{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </Card>
  );
}

function SimpleTable({
  head,
  rows,
}: {
  head: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted">
            {head.map((h) => (
              <th key={h} className="py-2 pr-4 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, i) => (
            <tr key={i} className="border-b border-border last:border-0">
              {cells.map((c, j) => (
                <td key={j} className="py-2 pr-4">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
