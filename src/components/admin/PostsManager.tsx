"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Post, Project } from "@/lib/api/types";
import { buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input } from "@/components/form";
import MarkdownEditor from "@/components/MarkdownEditor";
import { formatDate } from "@/lib/format";
import DeleteButton from "./DeleteButton";

const CONTENT_MAX = 7500;

const selectClass =
  "w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent-soft";

export default function PostsManager({
  initial,
  projects,
}: {
  initial: Post[];
  projects: Project[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [parentId, setParentId] = useState("0");
  const [name, setName] = useState("");
  const [contentMd, setContentMd] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setParentId("0");
    setName("");
    setContentMd("");
  };

  const startEdit = (post: Post) => {
    setError("");
    setEditingId(post.id);
    setName(post.name);
    setContentMd(post.content_md);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (editingId !== null) {
        await api("/api/post", {
          method: "PUT",
          body: { id: editingId, name, content_md: contentMd },
        });
      } else {
        await api("/api/post", {
          method: "POST",
          body: { parent_id: Number(parentId), name, content_md: contentMd },
        });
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
      await api(`/api/post/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    }
  };

  const projectName = (id: number) =>
    projects.find((p) => p.id === id)?.name ?? `#${id}`;

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-lg font-semibold">
            {editingId !== null ? "Edit post" : "New post"}
          </h2>
          {editingId === null && (
            <Field label="Project" htmlFor="post-project">
              <select
                id="post-project"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className={selectClass}
              >
                <option value="0">General discussion</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Field label="Title" htmlFor="post-name">
            <Input
              id="post-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Field>
          <Field label="Content (Markdown)" htmlFor="post-content">
            <MarkdownEditor
              id="post-content"
              value={contentMd}
              onChange={setContentMd}
              rows={8}
              maxLength={CONTENT_MAX}
              imageUpload
              onError={setError}
            />
          </Field>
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
        <EmptyState>No posts yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {initial.map((p) => (
            <Card key={p.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-xs text-muted">
                    {projectName(p.parent_id)} · {formatDate(p.updated_at)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    disabled={busy}
                    className={buttonStyles.ghost}
                  >
                    Edit
                  </button>
                  <DeleteButton onDelete={() => remove(p.id)} disabled={busy} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
