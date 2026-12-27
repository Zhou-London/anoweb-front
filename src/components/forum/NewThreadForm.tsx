"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Form, Select, SelectItem, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { ContentFormat, Post, Project } from "@/lib/api/types";
import MarkdownEditor from "@/components/MarkdownEditor";
import FileImportButton from "@/components/FileImportButton";
import HtmlDocCard from "@/components/HtmlDocCard";

const CONTENT_LIMIT = 30000;

export default function NewThreadForm({
  projects,
  htmlUpload = false,
}: {
  projects: Project[];
  /** Admin viewers may attach a raw HTML document as the post body. */
  htmlUpload?: boolean;
}) {
  const router = useRouter();
  const [projectId, setProjectId] = useState("0");
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [format, setFormat] = useState<ContentFormat>("markdown");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) {
      toast.error("Title and content are required.");
      return;
    }
    setBusy(true);
    try {
      const post = await api<Post>("/api/post", {
        method: "POST",
        body: { parent_id: Number(projectId), name: name.trim(), content_md: content, format },
      });
      router.push(`/forum/${post.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create discussion.");
      setBusy(false);
    }
  };

  return (
    <Form onSubmit={submit} className="space-y-6">
      <Select
        label="Topic"
        selectedKey={projectId}
        onSelectionChange={(key) => setProjectId(String(key ?? "0"))}
      >
        <SelectItem id="0">General discussion</SelectItem>
        {projects.map((p) => (
          <SelectItem key={p.id} id={String(p.id)}>
            {p.name}
          </SelectItem>
        ))}
      </Select>
      <TextField
        label="Title"
        value={name}
        onChange={setName}
        placeholder="What is it about?"
        maxLength={200}
        isRequired
      />
      {format === "html" ? (
        <HtmlDocCard
          content={content}
          onRemove={() => {
            setFormat("markdown");
            setContent("");
          }}
        />
      ) : (
        <MarkdownEditor
          label="Content"
          value={content}
          onChange={setContent}
          rows={12}
          maxLength={CONTENT_LIMIT}
          placeholder="Write your post…"
          isRequired
          imageUpload
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" color="primary" isLoading={busy}>
          Post
        </Button>
        <FileImportButton
          value={content}
          onChange={setContent}
          format={format}
          onFormatChange={setFormat}
          maxLength={CONTENT_LIMIT}
          htmlUpload={htmlUpload}
        />
      </div>
    </Form>
  );
}
