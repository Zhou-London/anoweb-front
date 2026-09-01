import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import type { Post } from "@/lib/api/types";
import EditThreadForm from "@/components/forum/EditThreadForm";

export const metadata: Metadata = {
  title: "Edit discussion",
  robots: { index: false },
};

export default async function EditThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!Number.isInteger(Number(id))) notFound();

  const [me, post] = await Promise.all([
    getCurrentUser(),
    tryGet<Post>(`/api/post/${id}`),
  ]);
  if (!post || !post.id) notFound();
  if (!me) redirect(`/login?next=/forum/${id}/edit`);
  if (!me.is_admin && me.id !== post.author_id) redirect(`/forum/${id}`);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="pt-4 text-3xl font-semibold tracking-tight">
        Edit discussion
      </h1>
      <EditThreadForm post={post} htmlUpload={me.is_admin} />
    </div>
  );
}
