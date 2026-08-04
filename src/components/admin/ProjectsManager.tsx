"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Project } from "@/lib/api/types";
import { buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input, Textarea } from "@/components/form";
import { formatDate } from "@/lib/format";
import DeleteButton from "./DeleteButton";
import ImageField from "./ImageField";

export default function ProjectsManager({ initial }: { initial: Project[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setLink("");
    setImageUrl("");
  };

  const startEdit = (p: Project) => {
    setError("");
    setEditingId(p.id);
    setName(p.name);
    setDescription(p.description);
    setLink(p.link);
    setImageUrl(p.image_url);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = { name, description, link, image_url: imageUrl };
      if (editingId !== null) {
        await api("/api/project", {
          method: "PUT",
          body: { id: editingId, ...body },
        });
      } else {
        await api("/api/project", { method: "POST", body });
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
      await api(`/api/project/${id}`, { method: "DELETE" });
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
            {editingId !== null ? "Edit project" : "New project"}
          </h2>
          <Field label="Name" htmlFor="project-name">
            <Input
              id="project-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </Field>
          <Field label="Description" htmlFor="project-description">
            <Textarea
              id="project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </Field>
          <Field label="Link" htmlFor="project-link">
            <Input
              id="project-link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://"
            />
          </Field>
          <ImageField
            id="project-image"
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
        <EmptyState>No projects yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {initial.map((p) => (
            <Card key={p.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.name}</p>
                  <p className="text-xs text-muted">{formatDate(p.created_at)}</p>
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
