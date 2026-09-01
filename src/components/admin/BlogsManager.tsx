"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Blog, BlogShort, ContentFormat } from "@/lib/api/types";
import { buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input } from "@/components/form";
import MarkdownEditor from "@/components/MarkdownEditor";
import FileImportButton from "@/components/FileImportButton";
import HtmlDocCard from "@/components/HtmlDocCard";
import { formatDate } from "@/lib/format";
import DeleteButton from "./DeleteButton";
import ImageField from "./ImageField";

const CONTENT_MAX = 60000;

export default function BlogsManager({ initial }: { initial: BlogShort[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [contentMd, setContentMd] = useState("");
  const [format, setFormat] = useState<ContentFormat>("markdown");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setContentMd("");
    setFormat("markdown");
    setImageUrl("");
  };

  const startEdit = async (id: number) => {
    setError("");
    setBusy(true);
    try {
      const blog = await api<Blog>(`/api/blog/${id}`);
      setEditingId(blog.id);
      setTitle(blog.title);
      setContentMd(blog.content_md);
      setFormat(blog.format ?? "markdown");
      setImageUrl(blog.image_url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load blog.");
    } finally {
      setBusy(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = { title, content_md: contentMd, format, image_url: imageUrl };
      if (editingId !== null) {
        await api("/api/blog", { method: "PUT", body: { id: editingId, ...body } });
      } else {
        await api("/api/blog", { method: "POST", body });
      }
      reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    setError("");
    try {
      await api(`/api/blog/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-lg font-semibold">
            {editingId !== null ? "Edit blog" : "New blog"}
          </h2>
          <Field label="Title" htmlFor="blog-title">
            <Input
              id="blog-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Field>
          <Field label="Content" htmlFor="blog-content">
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
                id="blog-content"
                value={contentMd}
                onChange={setContentMd}
                rows={10}
                maxLength={CONTENT_MAX}
                imageUpload
                onError={setError}
              />
            )}
          </Field>
          <ImageField
            id="blog-image"
            value={imageUrl}
            onChange={setImageUrl}
            onError={setError}
          />
          <FormError>{error}</FormError>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={buttonStyles.primary}>
              {editingId !== null ? "Save" : "Create"}
            </button>
            <FileImportButton
              value={contentMd}
              onChange={setContentMd}
              format={format}
              onFormatChange={setFormat}
              maxLength={CONTENT_MAX}
              htmlUpload
              onError={setError}
            />
            {editingId !== null && (
              <button
                type="button"
                onClick={reset}
                disabled={busy}
                className={buttonStyles.ghost}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </Card>

      {initial.length === 0 ? (
        <EmptyState>No blogs yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {initial.map((b) => (
            <Card key={b.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{b.title}</p>
                  <p className="text-xs text-muted">
                    {formatDate(b.created_at)} · {b.views} views ·{" "}
                    {b.likes_count} likes
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(b.id)}
                    disabled={busy}
                    className={buttonStyles.ghost}
                  >
                    Edit
                  </button>
                  <DeleteButton onDelete={() => remove(b.id)} disabled={busy} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
