import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb, Breadcrumbs, Chip, Link } from "@nowquant/nqui";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import type { Comment, Post, Project } from "@/lib/api/types";
import Content from "@/components/Content";
import MarkSeen from "@/components/MarkSeen";
import ThreadActions from "@/components/forum/ThreadActions";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import Comments from "@/components/forum/Comments";
import { contentSnippet, formatDate } from "@/lib/format";
import { SITE_URL } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await tryGet<Post>(`/api/post/${id}`);
  if (!post) return { title: "Discussion" };
  return {
    title: post.name,
    description: contentSnippet(post.content_md, post.format, 160),
    alternates: { canonical: `/forum/${id}` },
  };
}

export default async function ThreadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const [{ id }, { from }] = await Promise.all([params, searchParams]);
  if (!Number.isInteger(Number(id))) notFound();

  const [post, me, comments] = await Promise.all([
    tryGet<Post>(`/api/post/${id}`),
    getCurrentUser(),
    tryGet<Comment[]>(`/api/comment/post/${id}`),
  ]);
  if (!post || !post.id) notFound();

  const projects = await tryGet<Project[]>("/api/project");
  const project =
    post.parent_type === "project"
      ? projects?.find((p) => p.id === post.parent_id)
      : undefined;
  const canModify = !!me && (me.is_admin || me.id === post.author_id);

  // A project page links here with ?from=project — send those readers back to
  // the project, not to the forum index they never came from.
  const back =
    from === "project" && project
      ? { href: `/projects/${project.id}`, label: project.name }
      : { href: "/forum", label: "Forum" };

  const threadUrl = `${SITE_URL}/forum/${post.id}`;
  const person = (name: string, authorId: number | null) => ({
    "@type": "Person",
    name: name || "Anonymous",
    ...(authorId != null ? { url: `${SITE_URL}/members#member-${authorId}` } : {}),
  });
  const all = comments ?? [];
  const replies = (parentId: number) => all.filter((c) => c.parent_id === parentId);
  const commentLd = (c: Comment): Record<string, unknown> => ({
    "@type": "Comment",
    text: c.content,
    dateCreated: c.created_at,
    author: person(c.author_name, c.author_id),
    ...(c.likes_count > 0
      ? {
          interactionStatistic: {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/LikeAction",
            userInteractionCount: c.likes_count,
          },
        }
      : {}),
    ...(replies(c.id).length > 0 ? { comment: replies(c.id).map(commentLd) } : {}),
  });
  const topLevel = all.filter((c) => c.parent_id == null);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    "@id": threadUrl,
    mainEntityOfPage: threadUrl,
    headline: post.name,
    // Search engines expect plain text here; an HTML body can be a whole
    // uploaded document, so cap the excerpt instead of embedding it twice.
    text:
      post.format === "html"
        ? contentSnippet(post.content_md, post.format, 500)
        : post.content_md,
    datePublished: post.created_at,
    dateModified: post.updated_at,
    url: threadUrl,
    author: person(post.author_name, post.author_id),
    about: project ? { "@type": "Thing", name: project.name } : undefined,
    commentCount: all.length,
    ...(topLevel.length > 0 ? { comment: topLevel.map(commentLd) } : {}),
  };

  return (
    <article className="mx-auto max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <MarkSeen kind="forum" at={post.updated_at} />
      <div className="space-y-4 pt-4">
        <Breadcrumbs>
          <Breadcrumb href={back.href}>{back.label}</Breadcrumb>
          <Breadcrumb>{post.name}</Breadcrumb>
        </Breadcrumbs>
        <h1 className="text-3xl font-semibold tracking-tight">{post.name}</h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <AuthorAvatar name={post.author_name} photo={post.author_photo} size="sm" />
          {post.author_name && <span className="font-medium text-foreground">{post.author_name}</span>}
          {project ? (
            <Link href={`/projects/${project.id}`}>
              <Chip color="primary" size="sm">
                {project.name}
              </Chip>
            </Link>
          ) : (
            <Chip color="success" size="sm">
              General
            </Chip>
          )}
          <span>
            {formatDate(post.created_at)}
            {post.updated_at !== post.created_at &&
              ` · updated ${formatDate(post.updated_at)}`}
          </span>
        </div>
      </div>
      <div className="mt-8">
        <Content format={post.format}>{post.content_md}</Content>
      </div>
      {canModify && (
        <div className="mt-8">
          <ThreadActions postId={post.id} />
        </div>
      )}
      <Comments
        postId={post.id}
        viewer={me ? { id: me.id, isAdmin: me.is_admin } : null}
        initial={comments ?? []}
      />
    </article>
  );
}
