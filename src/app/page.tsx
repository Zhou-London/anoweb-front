import { Megaphone, Sparkles } from "lucide-react";
import {
  Accordion,
  AccordionItem,
  Avatar,
  Card,
  CardBody,
  CardHeader,
  CardRow,
  CardStack,
  CardTitle,
  Chip,
  EmptyState,
  Link,
  Stat,
} from "@nowquant/nqui";
import { tryGet } from "@/lib/api/server";
import type {
  Announcement,
  BlogShort,
  CoreSkill,
  Education,
  Experience,
  Post,
  Profile,
  Project,
  ResumeStats,
} from "@/lib/api/types";
import { CoverImage, LinkButton, SectionTitle } from "@/components/ui";
import ResumeButton from "@/components/home/ResumeButton";
import { formatCount, formatDate, formatMonth } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

const OWNER_PHOTO = "/image/profile-img.png";
// Public Drive file. The direct-download form saves the PDF instead of
// opening the Drive viewer.
const RESUME_URL =
  "https://drive.google.com/uc?export=download&id=115lqLM3xkYMkEEYvyTLLdAaKv7Lsh1oJ";

interface OverallStats {
  total_users: number;
  total_hours: number;
}

export default async function HomePage() {
  const [profile, skills, projects, blogs, latest, stats, experiences, educations, posts, resume] =
    await Promise.all([
      tryGet<Profile>("/api/profile"),
      tryGet<CoreSkill[]>("/api/core-skill"),
      tryGet<Project[]>("/api/project"),
      tryGet<BlogShort[]>("/api/blog/recent"),
      tryGet<{ announcement: Announcement }>("/api/announcement/latest"),
      tryGet<OverallStats>("/api/statistics/overall"),
      tryGet<{ experience: Experience[] }>("/api/experience"),
      tryGet<Education[]>("/api/education"),
      tryGet<Post[]>("/api/post"),
      tryGet<ResumeStats>("/api/resume/downloads"),
    ]);
  const exps = experiences?.experience ?? [];
  const edus = educations ?? [];
  // /api/post sorts by updated_at; the strip wants the latest by publish date.
  const latestPosts = (posts ?? [])
    .slice()
    .sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
    .slice(0, 3);

  const jsonLd = profile && {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    email: profile.email,
    url: SITE_URL,
    image: `${SITE_URL}${OWNER_PHOTO}`,
    sameAs: [profile.github, profile.linkedin].filter(Boolean),
    description: profile.bio,
  };

  return (
    <div className="space-y-16">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      {/* Hero */}
      <section className="flex flex-col-reverse items-center gap-8 pt-8 md:flex-row md:items-start md:justify-between">
        <div className="w-full max-w-xl min-w-0 text-center md:text-left">
          {latest?.announcement && (
            <>
              <Link href="/announcements" className="mb-6 max-w-full max-md:hidden">
                <Chip
                  color="primary"
                  variant="soft"
                  size="lg"
                  startContent={<Megaphone />}
                  className="min-w-0 max-w-full"
                >
                  <span className="min-w-0 truncate">{latest.announcement.title}</span>
                </Chip>
              </Link>
              <CardRow
                href="/announcements"
                size="sm"
                icon={<Megaphone />}
                iconColor="primary"
                title={<span className="line-clamp-2 text-sm">{latest.announcement.title}</span>}
                className="mb-6 text-left md:hidden"
              />
            </>
          )}
          <h1 className="text-5xl font-semibold tracking-tight">{profile?.name || "Hello"}</h1>
          {profile?.bio && <p className="mt-4 text-xl text-muted">{profile.bio}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 md:justify-start">
            <ResumeButton href={RESUME_URL} downloads={resume?.downloads ?? null} />
            <LinkButton href="/forum" variant="outline">
              Forum
            </LinkButton>
            <LinkButton href="/blog" variant="outline">
              Blog
            </LinkButton>
          </div>
          {stats && (
            <div className="mt-8 flex justify-center gap-8 md:justify-start">
              <Stat label="Members" value={formatCount(stats.total_users)} />
              <Stat label="Hours on site" value={stats.total_hours.toFixed(0)} />
            </div>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={OWNER_PHOTO}
          alt={profile?.name ? `Photo of ${profile.name}` : "Profile photo"}
          fetchPriority="high"
          className="size-48 shrink-0 rounded-3xl border border-border object-cover shadow-md sm:size-64"
        />
      </section>

      {/* Latest forum threads */}
      {latestPosts.length > 0 && (
        <section>
          <SectionTitle
            action={
              <Link href="/forum" variant="primary" className="text-sm">
                Forum
              </Link>
            }
          >
            Latest discussions
          </SectionTitle>
          <CardStack gap="sm">
            {latestPosts.map((p) => (
              <CardRow
                key={p.id}
                href={`/forum/${p.id}`}
                size="sm"
                title={p.name}
                description={[p.author_name, formatDate(p.created_at)].filter(Boolean).join(" · ")}
              />
            ))}
          </CardStack>
        </section>
      )}

      {/* Résumé: experience on the left, education and skills stacked on the right */}
      {(exps.length > 0 || edus.length > 0 || (skills?.length ?? 0) > 0) && (
        <section className="grid gap-8 lg:grid-cols-5">
          {exps.length > 0 && (
            <div className="min-w-0 lg:col-span-3">
              <SectionTitle>Experience</SectionTitle>
              <CardStack>
                {exps.map((e) => (
                  <Card key={e.id}>
                    <CardHeader>
                      <div className="flex min-w-0 items-start gap-4">
                        {e.image_url && (
                          <Avatar src={e.image_url} name={e.company} radius="md" />
                        )}
                        <CardTitle
                          description={`${e.company} · ${formatMonth(e.start_date)} – ${formatMonth(e.end_date, e.present)}`}
                        >
                          {e.position}
                        </CardTitle>
                      </div>
                      {e.present && (
                        <Chip color="success" variant="dot" size="sm">
                          Present
                        </Chip>
                      )}
                    </CardHeader>
                    {(e.description || (e.bullet_points?.length ?? 0) > 0) && (
                      <CardBody className="space-y-2 text-sm text-muted">
                        {e.description && <p>{e.description}</p>}
                        {e.bullet_points && e.bullet_points.length > 0 && (
                          <ul className="list-disc space-y-1 pl-4">
                            {e.bullet_points.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </CardBody>
                    )}
                  </Card>
                ))}
              </CardStack>
            </div>
          )}
          <div className="min-w-0 space-y-8 lg:col-span-2">
            {edus.length > 0 && (
              <div>
                <SectionTitle>Education</SectionTitle>
                <CardStack>
                  {edus.map((e) => (
                    <Card key={e.id}>
                      <CardHeader>
                        <div className="flex min-w-0 items-start gap-4">
                          {e.image_url && (
                            <Avatar src={e.image_url} name={e.school} radius="md" />
                          )}
                          <CardTitle
                            description={`${e.degree} · ${formatMonth(e.start_date)} – ${formatMonth(e.end_date)}`}
                          >
                            {e.link ? (
                              <Link href={e.link} target="_blank" rel="noreferrer" variant="foreground">
                                {e.school}
                              </Link>
                            ) : (
                              e.school
                            )}
                          </CardTitle>
                        </div>
                      </CardHeader>
                      {e.bullet_points && e.bullet_points.length > 0 && (
                        <CardBody>
                          <ul className="list-disc space-y-1 pl-4 text-sm text-muted">
                            {e.bullet_points.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        </CardBody>
                      )}
                    </Card>
                  ))}
                </CardStack>
              </div>
            )}
            {skills && skills.length > 0 && (
              <div>
                <SectionTitle>What I do</SectionTitle>
                <Accordion
                  variant="split"
                  allowsMultipleExpanded
                  defaultExpandedKeys={[String(skills[0].id)]}
                >
                  {skills.map((skill) => (
                    <AccordionItem
                      key={skill.id}
                      id={String(skill.id)}
                      title={skill.name}
                      icon={<Sparkles />}
                    >
                      <ul className="list-disc space-y-1 pl-4 text-sm text-muted">
                        {skill.bullet_points?.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Projects */}
      <section>
        <SectionTitle
          action={
            <Link href="/projects" variant="primary" className="text-sm">
              All projects
            </Link>
          }
        >
          Projects
        </SectionTitle>
        {projects && projects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((p) => (
              <Card key={p.id} href={`/projects/${p.id}`}>
                {p.image_url && <CoverImage src={p.image_url} className="aspect-video w-full" />}
                <CardBody>
                  <h3 className="text-base font-medium">{p.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">{p.description}</p>
                </CardBody>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="No projects yet" size="sm" />
        )}
      </section>

      {/* Recent blogs */}
      <section>
        <SectionTitle
          action={
            <Link href="/blog" variant="primary" className="text-sm">
              All posts
            </Link>
          }
        >
          From the blog
        </SectionTitle>
        {blogs && blogs.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {blogs.map((b) => (
              <Card key={b.id} href={`/blog/${b.id}`}>
                {b.image_url && <CoverImage src={b.image_url} className="aspect-video w-full" />}
                <CardBody>
                  <h3 className="line-clamp-2 text-base font-medium">{b.title}</h3>
                  <p className="mt-2 text-xs text-subtle">
                    {formatDate(b.created_at)} · {formatCount(b.views)} views
                  </p>
                </CardBody>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState title="No posts yet" size="sm" />
        )}
      </section>
    </div>
  );
}
