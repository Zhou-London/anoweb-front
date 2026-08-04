import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { Post, Project } from "@/lib/api/types";
import PostsManager from "@/components/admin/PostsManager";

export const metadata: Metadata = {
  title: "Admin · Forum posts",
};

export default async function AdminPostsPage() {
  await requireAdmin();
  const [posts, projects] = await Promise.all([
    tryGet<Post[]>("/api/post"),
    tryGet<Project[]>("/api/project"),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Forum posts</h1>
      <PostsManager initial={posts ?? []} projects={projects ?? []} />
    </div>
  );
}
