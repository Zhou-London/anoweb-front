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

  return <PostsManager initial={posts ?? []} projects={projects ?? []} />;
}
