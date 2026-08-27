import Link from "next/link";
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
} from "@/lib/api/types";
import {
  buttonStyles,
  Card,
  CoverImage,
  EmptyState,
  LinkButton,
  SectionTitle,
} from "@/components/ui";
import SkillCards from "@/components/home/SkillCards";
import ForumTicker from "@/components/home/ForumTicker";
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
  const [profile, skills, projects, blogs, latest, stats, experiences, educations, posts] =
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
    ]);
  const exps = experiences?.experience ?? [];
  // /api/post sorts by updated_at; the ticker wants the latest by publish date.
  const tickerPosts = (posts ?? [])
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

      {/* Hero — photo front and centre */}
      <section className="flex flex-col-reverse items-center gap-10 pt-8 md:flex-row md:items-start md:justify-between">
        <div className="animate-fade-up max-w-xl text-center md:text-left">
          {latest?.announcement && (
            <Link
              href="/announcements"
              className={`mb-6 inline-flex max-w-full items-center gap-2 rounded-full bg-accent-soft py-1.5 pl-4 text-sm text-accent transition-colors hover:bg-surface-2 ${
                latest.announcement.image_url ? "pr-1.5" : "pr-4"
              }`}
            >
              <span className="shrink-0 font-medium">New</span>
              <span className="truncate">{latest.announcement.title}</span>
              {latest.announcement.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={latest.announcement.image_url}
                  alt=""
                  className="h-6 w-6 shrink-0 rounded-full object-cover"
                />
              )}
            </Link>
          )}
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            {profile?.name || "Hello"}
          </h1>
          {profile?.bio && <p className="mt-4 text-lg text-muted">{profile.bio}</p>}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <LinkButton href="/forum">Visit the forum</LinkButton>
            <LinkButton href="/blog" variant="secondary">
              Read the blog
            </LinkButton>
            <a href={RESUME_URL} className={buttonStyles.secondary}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d="M12 4v11" />
                <path d="M7 10l5 5 5-5" />
                <path d="M5 20h14" />
              </svg>
              Download CV
            </a>
          </div>
          {stats && (
            <p className="mt-6 text-sm text-muted">
              {formatCount(stats.total_users)} members ·{" "}
              {stats.total_hours.toFixed(0)} hours spent here
            </p>
          )}
        </div>
        <div className="animate-fade-up relative shrink-0" style={{ animationDelay: "120ms" }}>
          <div
            aria-hidden
            className="absolute -inset-3 rounded-[2rem] bg-accent-soft"
            style={{ transform: "rotate(-4deg)" }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OWNER_PHOTO}
            alt={profile?.name ? `Photo of ${profile.name}` : "Profile photo"}
            fetchPriority="high"
            className="relative h-52 w-52 rounded-[1.75rem] border border-border object-cover shadow-lg sm:h-64 sm:w-64"
          />
        </div>
      </section>

      {/* Latest forum threads — slim auto-rotating strip */}
      {tickerPosts.length > 0 && (
        <section className="animate-fade-up" style={{ animationDelay: "140ms" }}>
          <ForumTicker posts={tickerPosts} />
        </section>
      )}

      {/* Résumé — first thing below the fold line */}
      {(exps.length > 0 || (educations?.length ?? 0) > 0) && (
        <section className="animate-fade-up" style={{ animationDelay: "160ms" }}>
          <div className="grid gap-10 lg:grid-cols-5">
            {exps.length > 0 && (
              <div className="lg:col-span-3">
                <SectionTitle>Experience</SectionTitle>
                <div className="relative space-y-6 border-l border-border pl-6">
                  {exps.map((e) => (
                    <div key={e.id} className="relative">
                      <span
                        aria-hidden
                        className="absolute -left-[1.85rem] top-1.5 h-3 w-3 rounded-full border-2 border-accent bg-bg"
                      />
                      <div className="flex items-start gap-3">
                        {e.image_url && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={e.image_url}
                            alt=""
                            loading="lazy"
                            className="mt-0.5 h-10 w-10 shrink-0 rounded-lg object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <h3 className="font-medium">{e.position}</h3>
                          <p className="text-sm text-muted">
                            {e.company} · {formatMonth(e.start_date)} –{" "}
                            {formatMonth(e.end_date, e.present)}
                          </p>
                          {e.description && (
                            <p className="mt-1.5 text-sm text-muted">{e.description}</p>
                          )}
                          {e.bullet_points && e.bullet_points.length > 0 && (
                            <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-muted">
                              {e.bullet_points.map((b) => (
                                <li key={b}>{b}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {(educations?.length ?? 0) > 0 && (
              <div className="lg:col-span-2">
                <SectionTitle>Education</SectionTitle>
                <div className="space-y-4">
                  {educations!.map((e) => (
                    <Card key={e.id} className="flex gap-4 !p-4">
                      {e.image_url && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={e.image_url}
                          alt=""
                          loading="lazy"
                          className="h-10 w-10 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <div className="min-w-0">
                        <h3 className="font-medium">
                          {e.link ? (
                            <a
                              href={e.link}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:text-accent hover:underline"
                            >
                              {e.school}
                            </a>
                          ) : (
                            e.school
                          )}
                        </h3>
                        <p className="text-sm text-muted">
                          {e.degree} · {formatMonth(e.start_date)} –{" "}
                          {formatMonth(e.end_date)}
                        </p>
                        {e.bullet_points && e.bullet_points.length > 0 && (
                          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-muted">
                            {e.bullet_points.map((b) => (
                              <li key={b}>{b}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Skills — interactive cards */}
      {skills && skills.length > 0 && (
        <section>
          <SectionTitle>What I do</SectionTitle>
          <SkillCards skills={skills} />
        </section>
      )}

      {/* Projects */}
      <section>
        <SectionTitle
          action={
            <Link href="/projects" className="text-sm text-accent hover:underline">
              All projects
            </Link>
          }
        >
          Projects
        </SectionTitle>
        {projects && projects.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((p) => (
              <Link key={p.id} href={`/projects/${p.id}`} className="group">
                <Card className="h-full transition-colors group-hover:border-accent">
                  {p.image_url && (
                    <CoverImage src={p.image_url} className="mb-4 aspect-video w-full" />
                  )}
                  <h3 className="font-medium group-hover:text-accent">{p.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-muted">
                    {p.description}
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState>No projects yet.</EmptyState>
        )}
      </section>

      {/* Recent blogs */}
      <section>
        <SectionTitle
          action={
            <Link href="/blog" className="text-sm text-accent hover:underline">
              All posts
            </Link>
          }
        >
          From the blog
        </SectionTitle>
        {blogs && blogs.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {blogs.map((b) => (
              <Link key={b.id} href={`/blog/${b.id}`} className="group">
                <Card className="h-full transition-colors group-hover:border-accent">
                  {b.image_url && (
                    <CoverImage src={b.image_url} className="mb-4 aspect-video w-full" />
                  )}
                  <h3 className="line-clamp-2 font-medium group-hover:text-accent">
                    {b.title}
                  </h3>
                  <p className="mt-2 text-xs text-muted">
                    {formatDate(b.created_at)} · {formatCount(b.views)} views
                  </p>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState>No posts yet.</EmptyState>
        )}
      </section>
    </div>
  );
}
