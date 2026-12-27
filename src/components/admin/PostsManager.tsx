"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Select, SelectItem, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { ContentFormat, Post, Project } from "@/lib/api/types";
import MarkdownEditor from "@/components/MarkdownEditor";
import FileImportButton from "@/components/FileImportButton";
import HtmlDocCard from "@/components/HtmlDocCard";
import { formatDate } from "@/lib/format";
import ManagerForm from "./ManagerForm";
import ManagerList from "./ManagerList";

const CONTENT_MAX = 30000;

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
  const [format, setFormat] = useState<ContentFormat>("markdown");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setParentId("0");
    setName("");
    setContentMd("");
    setFormat("markdown");
  };

  const startEdit = (post: Post) => {
    setEditingId(post.id);
    setName(post.name);
    setContentMd(post.content_md);
    setFormat(post.format ?? "markdown");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (editingId !== null) {
        await api("/api/post", {
          method: "PUT",
          body: { id: editingId, name, content_md: contentMd, format },
        });
      } else {
        await api("/api/post", {
          method: "POST",
          body: { parent_id: Number(parentId), name, content_md: contentMd, format },
        });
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
      await api(`/api/post/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete.");
      throw err;
    }
  };

  const projectName = (id: number) =>
    projects.find((p) => p.id === id)?.name ?? `#${id}`;

  return (
    <div className="space-y-6">
      <ManagerForm
        what="post"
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
        {editingId === null && (
          <Select
            label="Project"
            selectedKey={parentId}
            onSelectionChange={(key) => setParentId(String(key ?? "0"))}
          >
            <SelectItem id="0">General discussion</SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} id={String(p.id)}>
                {p.name}
              </SelectItem>
            ))}
          </Select>
        )}
        <TextField label="Title" value={name} onChange={setName} isRequired />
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
            rows={8}
            maxLength={CONTENT_MAX}
            imageUpload
          />
        )}
      </ManagerForm>

      <ManagerList
        what="this post"
        empty="No posts yet"
        busy={busy}
        rows={initial.map((p) => ({
          id: p.id,
          title: p.name,
          description: `${p.parent_type === "project" ? projectName(p.parent_id) : "General"} · ${formatDate(p.updated_at)}`,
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
