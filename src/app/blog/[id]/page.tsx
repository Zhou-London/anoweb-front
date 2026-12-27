import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumb, Breadcrumbs, Chip, Divider } from "@nowquant/nqui";
import { Calendar, Eye } from "lucide-react";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import type { BlogWithLikeStatus } from "@/lib/api/types";
import Content from "@/components/Content";
import MarkSeen from "@/components/MarkSeen";
import LikeButton from "@/components/blog/LikeButton";
import ViewPing from "@/components/blog/ViewPing";
import { CoverImage } from "@/components/ui";
import { contentSnippet, formatCount, formatDate } from "@/lib/format";
import { SITE_NAME, SITE_URL } from "@/lib/site";

function excerpt(content: string, format?: string, length = 160): string {
  if (format === "html") return contentSnippet(content, format, length);
  return content
    .replace(/[#*_>`[\]()!-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, length);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const blog = await tryGet<BlogWithLikeStatus>(`/api/blog/${id}`);
  if (!blog) return { title: "Blog" };
  return {
    title: blog.title,
    description: excerpt(blog.content_md, blog.format),
    alternates: { canonical: `/blog/${id}` },
    openGraph: {
      type: "article",
      title: blog.title,
      description: excerpt(blog.content_md, blog.format),
      images: blog.image_url ? [blog.image_url] : undefined,
      publishedTime: blog.created_at,
      modifiedTime: blog.updated_at,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Number.isInteger(Number(id))) notFound();

  const [blog, me] = await Promise.all([
    tryGet<BlogWithLikeStatus>(`/api/blog/${id}`),
    getCurrentUser(),
  ]);
  if (!blog || !blog.id) notFound();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: blog.title,
      datePublished: blog.created_at,
      dateModified: blog.updated_at,
      image: blog.image_url || undefined,
      url: `${SITE_URL}/blog/${blog.id}`,
      author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
      mainEntityOfPage: `${SITE_URL}/blog/${blog.id}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 2, name: blog.title },
      ],
    },
  ];

  return (
    <article className="mx-auto max-w-3xl">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ViewPing blogId={blog.id} />
      <MarkSeen kind="blog" at={blog.updated_at} />
      <div className="space-y-4 pt-4">
        <Breadcrumbs>
          <Breadcrumb href="/blog">Blog</Breadcrumb>
          <Breadcrumb>{blog.title}</Breadcrumb>
        </Breadcrumbs>
        <h1 className="text-3xl font-semibold tracking-tight">{blog.title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="outline" color="neutral" startContent={<Calendar />}>
            {formatDate(blog.created_at)}
          </Chip>
          <Chip variant="outline" color="neutral" startContent={<Eye />}>
            {formatCount(blog.views)}
          </Chip>
        </div>
      </div>
      {blog.image_url && (
        <CoverImage src={blog.image_url} className="mt-6 w-full rounded-2xl" />
      )}
      <div className="mt-8">
        <Content format={blog.format}>{blog.content_md}</Content>
      </div>
      <Divider className="my-8" />
      <LikeButton
        blogId={blog.id}
        hasLiked={blog.has_liked}
        likesCount={blog.likes_count}
        isAuthenticated={!!me}
      />
    </article>
  );
}
