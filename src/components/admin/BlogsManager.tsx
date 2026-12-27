"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { Blog, BlogShort, ContentFormat } from "@/lib/api/types";
import MarkdownEditor from "@/components/MarkdownEditor";
import FileImportButton from "@/components/FileImportButton";
import HtmlDocCard from "@/components/HtmlDocCard";
import { formatDate } from "@/lib/format";
import ImageField from "./ImageField";
import ManagerForm from "./ManagerForm";
import ManagerList from "./ManagerList";

const CONTENT_MAX = 60000;

export default function BlogsManager({ initial }: { initial: BlogShort[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [contentMd, setContentMd] = useState("");
  const [format, setFormat] = useState<ContentFormat>("markdown");
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setContentMd("");
    setFormat("markdown");
    setImageUrl("");
  };

  const startEdit = async (id: number) => {
    setBusy(true);
    try {
      const blog = await api<Blog>(`/api/blog/${id}`);
      setEditingId(blog.id);
      setTitle(blog.title);
      setContentMd(blog.content_md);
      setFormat(blog.format ?? "markdown");
      setImageUrl(blog.image_url);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load blog.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { title, content_md: contentMd, format, image_url: imageUrl };
      if (editingId !== null) {
        await api("/api/blog", { method: "PUT", body: { id: editingId, ...body } });
      } else {
        await api("/api/blog", { method: "POST", body });
      }
      toast.success("Saved");
      reset();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await api(`/api/blog/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete.");
      throw err;
    }
  };

  return (
    <div className="space-y-6">
      <ManagerForm
        what="blog"
        editing={editingId !== null}
        busy={busy}
        onSubmit={submit}
        onCancel={reset}
        extraActions={
          <FileImportButton
            value={contentMd}
            onChange={setContentMd}
            format={format}
            onFormatChange={setFormat}
            maxLength={CONTENT_MAX}
            htmlUpload
          />
        }
      >
        <TextField label="Title" value={title} onChange={setTitle} isRequired />
        {format === "html" ? (
          <HtmlDocCard
            content={contentMd}
            onRemove={() => {
              setFormat("markdown");
              setContentMd("");
            }}
          />
        ) : (
          <MarkdownEditor
            label="Content"
            value={contentMd}
            onChange={setContentMd}
            rows={10}
            maxLength={CONTENT_MAX}
            imageUpload
          />
        )}
        <ImageField value={imageUrl} onChange={setImageUrl} />
      </ManagerForm>

      <ManagerList
        what="this blog"
        empty="No blogs yet"
        busy={busy}
        rows={initial.map((b) => ({
          id: b.id,
          title: b.title,
          description: `${formatDate(b.created_at)} · ${b.views} views · ${b.likes_count} likes`,
        }))}
        onEdit={(row) => startEdit(row.id)}
        onDelete={remove}
      />
    </div>
  );
}
