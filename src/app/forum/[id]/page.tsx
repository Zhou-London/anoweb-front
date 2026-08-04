import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import type { Comment, Post, Project } from "@/lib/api/types";
import Markdown from "@/components/Markdown";
import MarkSeen from "@/components/MarkSeen";
import ThreadActions from "@/components/forum/ThreadActions";
import AuthorAvatar from "@/components/forum/AuthorAvatar";
import Comments from "@/components/forum/Comments";
import { Badge } from "@/components/ui";
import { formatDate } from "@/lib/format";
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
    description: post.content_md.replace(/[#*_>`]/g, " ").slice(0, 160),
    alternates: { canonical: `/forum/${id}` },
  };
}

export default async function ThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    headline: post.name,
    datePublished: post.created_at,
    dateModified: post.updated_at,
    url: `${SITE_URL}/forum/${post.id}`,
    author: post.author_name
      ? { "@type": "Person", name: post.author_name }
      : undefined,
    about: project ? { "@type": "Thing", name: project.name } : undefined,
    commentCount: comments?.length ?? 0,
  };

  return (
    <article className="mx-auto max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <MarkSeen kind="forum" id={post.id} />
      <div className="pt-4">
        <Link href="/forum" className="text-sm text-accent hover:underline">
          ← Forum
        </Link>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">{post.name}</h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
          <AuthorAvatar name={post.author_name} photo={post.author_photo} size={28} />
          {post.author_name && <span>{post.author_name}</span>}
          {project ? (
            <Link href={`/projects/${project.id}`}>
              <Badge>{project.name}</Badge>
            </Link>
          ) : (
            <Badge tone="success">General</Badge>
          )}
          <span>
            {formatDate(post.created_at)}
            {post.updated_at !== post.created_at &&
              ` · updated ${formatDate(post.updated_at)}`}
          </span>
        </div>
      </div>
      <div className="mt-8">
        <Markdown>{post.content_md}</Markdown>
      </div>
      {canModify && (
        <div className="mt-10 border-t border-border pt-6">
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
