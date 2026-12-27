import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { BlogShort } from "@/lib/api/types";
import BlogsManager from "@/components/admin/BlogsManager";

export const metadata: Metadata = {
  title: "Admin · Blogs",
};

export default async function AdminBlogsManagerPage() {
  await requireAdmin();
  const blogs = await tryGet<BlogShort[]>("/api/blog");
  return <BlogsManager initial={blogs ?? []} />;
}
