"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { TextArea, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { Project } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import ImageField from "./ImageField";
import ManagerForm from "./ManagerForm";
import ManagerList from "./ManagerList";

export default function ProjectsManager({ initial }: { initial: Project[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setLink("");
    setImageUrl("");
  };

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setName(p.name);
    setDescription(p.description);
    setLink(p.link);
    setImageUrl(p.image_url);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { name, description, link, image_url: imageUrl };
      if (editingId !== null) {
        await api("/api/project", { method: "PUT", body: { id: editingId, ...body } });
      } else {
        await api("/api/project", { method: "POST", body });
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
      await api(`/api/project/${id}`, { method: "DELETE" });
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
        what="project"
        editing={editingId !== null}
        busy={busy}
        onSubmit={submit}
        onCancel={reset}
      >
        <TextField label="Name" value={name} onChange={setName} isRequired />
        <TextArea label="Description" value={description} onChange={setDescription} rows={4} />
        <TextField label="Link" type="url" value={link} onChange={setLink} placeholder="https://" />
        <ImageField value={imageUrl} onChange={setImageUrl} />
      </ManagerForm>

      <ManagerList
        what="this project"
        empty="No projects yet"
        busy={busy}
        rows={initial.map((p) => ({
          id: p.id,
          title: p.name,
          description: formatDate(p.created_at),
        }))}
        onEdit={(row) => {
          const p = initial.find((x) => x.id === row.id);
          if (p) startEdit(p);
        }}
        onDelete={remove}
      />
    </div>
  );
}
