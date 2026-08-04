"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Announcement } from "@/lib/api/types";
import { buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input } from "@/components/form";
import MarkdownEditor from "@/components/MarkdownEditor";
import { formatDate } from "@/lib/format";
import DeleteButton from "./DeleteButton";
import ImageField from "./ImageField";

export default function AnnouncementsManager({
  initial,
}: {
  initial: Announcement[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [contentMd, setContentMd] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setContentMd("");
    setImageUrl("");
  };

  const startEdit = (a: Announcement) => {
    setError("");
    setEditingId(a.id);
    setTitle(a.title);
    setContentMd(a.content_md);
    setImageUrl(a.image_url);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = { title, content_md: contentMd, image_url: imageUrl };
      if (editingId !== null) {
        await api("/api/announcement", {
          method: "PUT",
          body: { id: editingId, ...body },
        });
      } else {
        await api("/api/announcement", { method: "POST", body });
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
      await api(`/api/announcement/${id}`, { method: "DELETE" });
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
            {editingId !== null ? "Edit announcement" : "New announcement"}
          </h2>
          <Field label="Title" htmlFor="announcement-title">
            <Input
              id="announcement-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Field>
          <Field label="Content (Markdown)" htmlFor="announcement-content">
            <MarkdownEditor
              id="announcement-content"
              value={contentMd}
              onChange={setContentMd}
              rows={6}
            />
          </Field>
          <ImageField
            id="announcement-image"
            value={imageUrl}
            onChange={setImageUrl}
            onError={setError}
          />
          <FormError>{error}</FormError>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={buttonStyles.primary}>
              {editingId !== null ? "Save" : "Create"}
            </button>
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
        <EmptyState>No announcements yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {initial.map((a) => (
            <Card key={a.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{a.title}</p>
                  <p className="text-xs text-muted">{formatDate(a.created_at)}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(a)}
                    disabled={busy}
                    className={buttonStyles.ghost}
                  >
                    Edit
                  </button>
                  <DeleteButton onDelete={() => remove(a.id)} disabled={busy} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
