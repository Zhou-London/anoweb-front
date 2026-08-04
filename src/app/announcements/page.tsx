import type { Metadata } from "next";
import { tryGet } from "@/lib/api/server";
import type { Announcement } from "@/lib/api/types";
import { Badge, Card, EmptyState } from "@/components/ui";
import { formatDate } from "@/lib/format";
import Markdown from "@/components/Markdown";

export const metadata: Metadata = {
  title: "Announcements",
  description: "Site news and announcements.",
  alternates: { canonical: "/announcements" },
};

export default async function AnnouncementsPage() {
  const data = await tryGet<{ announcements: Announcement[] }>("/api/announcement");
  const announcements = data?.announcements ?? [];
  const [latest, ...older] = announcements;

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <div className="pt-4">
        <h1 className="text-3xl font-semibold tracking-tight">Announcements</h1>
        {announcements.length > 0 && (
          <p className="mt-2 text-sm text-muted">
            {announcements.length} update{announcements.length > 1 ? "s" : ""} ·
            latest {formatDate(latest.created_at)}
          </p>
        )}
      </div>

      {announcements.length === 0 && <EmptyState>No announcements yet.</EmptyState>}

      {latest && (
        <Card className="animate-fade-up border-accent">
          <div className="flex flex-wrap items-center gap-3">
            <Badge>Latest</Badge>
            <span className="text-xs text-muted">{formatDate(latest.created_at)}</span>
          </div>
          <h2 className="mt-2 text-xl font-semibold">{latest.title}</h2>
          {latest.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={latest.image_url}
              alt=""
              className="mt-4 w-full rounded-xl object-cover"
            />
          )}
          <div className="mt-4 text-sm">
            <Markdown>{latest.content_md}</Markdown>
          </div>
        </Card>
      )}

      {older.length > 0 && (
        <div className="relative space-y-8 border-l border-border pl-6">
          {older.map((a, i) => (
            <div
              key={a.id}
              className="animate-fade-up relative"
              style={{ animationDelay: `${(i + 1) * 60}ms` }}
            >
              <span
                aria-hidden
                className="absolute -left-[1.85rem] top-1.5 h-3 w-3 rounded-full border-2 border-border bg-bg"
              />
              <p className="text-xs text-muted">{formatDate(a.created_at)}</p>
              <h2 className="mt-1 font-semibold">{a.title}</h2>
              {a.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={a.image_url}
                  alt=""
                  loading="lazy"
                  className="mt-3 max-h-64 w-full rounded-xl object-cover"
                />
              )}
              <div className="mt-2 text-sm text-muted">
                <Markdown>{a.content_md}</Markdown>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
