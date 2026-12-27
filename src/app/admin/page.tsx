import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Card,
  Cell,
  Column,
  EmptyState,
  KpiCard,
  Row,
  Table,
  TableBody,
  TableContainer,
  TableHeader,
} from "@nowquant/nqui";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { TrackingRecord } from "@/lib/api/types";
import { SectionTitle } from "@/components/ui";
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
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <KpiCard size="sm" label="Total users" value={overall?.total_users ?? 0} />
        <KpiCard size="sm" label="Visitors ever" value={overall?.unique_visitors_ever ?? 0} />
        <KpiCard size="sm" label="Visitors (24h)" value={overall?.unique_visitors_24h ?? 0} />
        <KpiCard size="sm" label="Registered (24h)" value={overall?.registered_visitors_24h ?? 0} />
        <KpiCard size="sm" label="Guests (24h)" value={overall?.guest_visitors_24h ?? 0} />
        <KpiCard size="sm" label="Active today" value={overall?.active_users_today ?? 0} />
        <KpiCard size="sm" label="Total hours" value={(overall?.total_hours ?? 0).toFixed(0)} />
      </div>

      <section>
        <SectionTitle>Signups (48h)</SectionTitle>
        {signupRows.length === 0 ? (
          <EmptyState size="sm" title="No signups" />
        ) : (
          <CountTable
            label="Signups per hour"
            head={["Hour", "Count"]}
            rows={signupRows.map((r) => ({ id: r.hour, cells: [r.hour, r.count] }))}
          />
        )}
      </section>

      <section>
        <SectionTitle>Daily active (30d)</SectionTitle>
        {dailyRows.length === 0 ? (
          <EmptyState size="sm" title="No activity" />
        ) : (
          <CountTable
            label="Daily active users"
            head={["Date", "Count"]}
            rows={dailyRows.map((r) => ({
              id: r.date,
              cells: [formatDate(r.date) || r.date, r.count],
            }))}
          />
        )}
      </section>

      <section>
        <SectionTitle>Recent sessions</SectionTitle>
        {sessions.length === 0 ? (
          <EmptyState size="sm" title="No sessions" />
        ) : (
          <CountTable
            label="Recent sessions"
            head={["User", "Started", "Duration"]}
            rows={sessions.map((s) => ({
              id: s.id,
              cells: [s.user_id ?? "—", formatDate(s.start_time), `${(s.duration / 60).toFixed(0)} min`],
            }))}
          />
        )}
      </section>
    </div>
  );
}

/** First column is the row header; the last column is numeric. */
function CountTable({
  label,
  head,
  rows,
}: {
  label: string;
  head: string[];
  rows: { id: string | number; cells: ReactNode[] }[];
}) {
  const last = head.length - 1;
  return (
    <Card>
      <TableContainer bare>
        <Table aria-label={label} density="compact">
          <TableHeader>
            {head.map((h, i) => (
              <Column key={h} isRowHeader={i === 0} align={i === last ? "end" : "start"}>
                {h}
              </Column>
            ))}
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <Row key={r.id} id={r.id}>
                {r.cells.map((c, i) => (
                  <Cell key={i} numeric={i === last} align={i === last ? "end" : "start"}>
                    {c}
                  </Cell>
                ))}
              </Row>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}
