import type { MetadataRoute } from "next";
import { publicGet } from "@/lib/api/server";
import type { BlogShort, Post, Project } from "@/lib/api/types";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blogs, posts, projects] = await Promise.all([
    publicGet<BlogShort[]>("/api/blog"),
    publicGet<Post[]>("/api/post"),
    publicGet<Project[]>("/api/project"),
  ]);

  const statics: MetadataRoute.Sitemap = [
    "",
    "/blog",
    "/forum",
    "/projects",
    "/members",
    "/announcements",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "daily",
    priority: path === "" ? 1 : 0.7,
  }));

  return [
    ...statics,
    ...(blogs ?? []).map((b) => ({
      url: `${SITE_URL}/blog/${b.id}`,
      lastModified: new Date(b.updated_at),
      priority: 0.8,
    })),
    ...(posts ?? []).map((p) => ({
      url: `${SITE_URL}/forum/${p.id}`,
      lastModified: new Date(p.updated_at),
      priority: 0.6,
    })),
    ...(projects ?? []).map((p) => ({
      url: `${SITE_URL}/projects/${p.id}`,
      lastModified: new Date(p.updated_at),
      priority: 0.6,
    })),
  ];
}
