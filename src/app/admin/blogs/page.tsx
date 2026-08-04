import type { Metadata } from "next";
import { requireAdmin, tryGet } from "@/lib/api/server";
import type { BlogShort } from "@/lib/api/types";
import BlogsManager from "@/components/admin/BlogsManager";

export const metadata: Metadata = {
  title: "Admin · Blogs",
};

export default async function AdminBlogsPage() {
  await requireAdmin();
  const blogs = await tryGet<BlogShort[]>("/api/blog");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Blogs</h1>
      <BlogsManager initial={blogs ?? []} />
    </div>
  );
}
