import { getCurrentUser, tryGet } from "@/lib/api/server";
import type { BlogShort, Paged, Post, Project } from "@/lib/api/types";
import { isFresh } from "@/lib/format";
import { getSeenAt } from "@/lib/seen";
import SiteNav from "@/components/site/SiteNav";

export default async function Header() {
  const [
    me,
    recentBlogs,
    latestPost,
    latestProjects,
    seenBlog,
    seenForum,
    seenProjects,
  ] = await Promise.all([
    getCurrentUser(),
    tryGet<BlogShort[]>("/api/blog/recent"),
    tryGet<Post>("/api/post/latest"),
    tryGet<Paged<Project>>("/api/project?sort=updated&order=desc&page=1&page_size=1"),
    getSeenAt("blog"),
    getSeenAt("forum"),
    getSeenAt("projects"),
  ]);
  // Mirrors the per-list "New" badge: lit while the section's most recently
  // updated item is under 3 days old and hasn't been opened yet (seen_*
  // cookie via <MarkSeen>). All three sources are ordered by updated_at, so
  // the first row is the one to test.
  const newestBlog = recentBlogs?.[0];
  const newestProject = latestProjects?.items?.[0];
  const fresh: Record<string, boolean> = {
    "/blog": !!newestBlog && isFresh(newestBlog.updated_at, seenBlog),
    "/forum": !!latestPost && isFresh(latestPost.updated_at, seenForum),
    "/projects":
      !!newestProject && isFresh(newestProject.updated_at, seenProjects),
  };

  const viewer = me
    ? { username: me.username, photo: me.profile_photo, isAdmin: me.is_admin }
    : null;

  return <SiteNav me={viewer} fresh={fresh} />;
}
