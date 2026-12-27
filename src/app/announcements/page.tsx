import type { Metadata } from "next";
import {
  Card,
  CardBody,
  CardHeader,
  CardStack,
  CardTitle,
  Chip,
  EmptyState,
} from "@nowquant/nqui";
import { tryGet } from "@/lib/api/server";
import type { Announcement } from "@/lib/api/types";
import { CoverImage, PageTitle } from "@/components/ui";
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
    <div className="mx-auto max-w-3xl space-y-8">
      <PageTitle
        actions={
          announcements.length > 0 ? (
            <Chip variant="outline" color="neutral">
              {announcements.length}
            </Chip>
          ) : undefined
        }
      >
        Announcements
      </PageTitle>

      {announcements.length === 0 && <EmptyState title="No announcements yet" />}

      {latest && (
        <Card variant="elevated">
          <CardHeader>
            <CardTitle description={formatDate(latest.created_at)}>{latest.title}</CardTitle>
            <Chip color="primary">Latest</Chip>
          </CardHeader>
          {latest.image_url && (
            <CoverImage src={latest.image_url} className="mx-6 mt-2 max-h-80 rounded-xl" />
          )}
          <CardBody>
            <Markdown className="text-sm">{latest.content_md}</Markdown>
          </CardBody>
        </Card>
      )}

      {older.length > 0 && (
        <CardStack>
          {older.map((a) => (
            <Card key={a.id}>
              <CardHeader>
                <CardTitle description={formatDate(a.created_at)}>{a.title}</CardTitle>
              </CardHeader>
              {a.image_url && (
                <CoverImage src={a.image_url} className="mx-6 mt-2 max-h-64 rounded-xl" />
              )}
              <CardBody>
                <Markdown className="text-sm text-muted">{a.content_md}</Markdown>
              </CardBody>
            </Card>
          ))}
        </CardStack>
      )}
    </div>
  );
}
