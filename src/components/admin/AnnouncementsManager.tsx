"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { Announcement } from "@/lib/api/types";
import MarkdownEditor from "@/components/MarkdownEditor";
import { formatDate } from "@/lib/format";
import ImageField from "./ImageField";
import ManagerForm from "./ManagerForm";
import ManagerList from "./ManagerList";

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
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setContentMd("");
    setImageUrl("");
  };

  const startEdit = (a: Announcement) => {
    setEditingId(a.id);
    setTitle(a.title);
    setContentMd(a.content_md);
    setImageUrl(a.image_url);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { title, content_md: contentMd, image_url: imageUrl };
      if (editingId !== null) {
        await api("/api/announcement", { method: "PUT", body: { id: editingId, ...body } });
      } else {
        await api("/api/announcement", { method: "POST", body });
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
      await api(`/api/announcement/${id}`, { method: "DELETE" });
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
        what="announcement"
        editing={editingId !== null}
        busy={busy}
        onSubmit={submit}
        onCancel={reset}
      >
        <TextField label="Title" value={title} onChange={setTitle} isRequired />
        <MarkdownEditor label="Content" value={contentMd} onChange={setContentMd} rows={6} />
        <ImageField value={imageUrl} onChange={setImageUrl} />
      </ManagerForm>

      <ManagerList
        what="this announcement"
        empty="No announcements yet"
        busy={busy}
        rows={initial.map((a) => ({
          id: a.id,
          title: a.title,
          description: formatDate(a.created_at),
        }))}
        onEdit={(row) => {
          const a = initial.find((x) => x.id === row.id);
          if (a) startEdit(a);
        }}
        onDelete={remove}
      />
    </div>
  );
}
