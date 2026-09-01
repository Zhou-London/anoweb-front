"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { ContentFormat, Post, Project } from "@/lib/api/types";
import { buttonStyles } from "@/components/ui";
import { Field, FormError, Input } from "@/components/form";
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
  const [projectId, setProjectId] = useState(0);
  const [name, setName] = useState("");
  const [content, setContent] = useState("");
  const [format, setFormat] = useState<ContentFormat>("markdown");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !content.trim()) {
      setError("Title and content are required.");
      return;
    }
    setBusy(true);
    try {
      const post = await api<Post>("/api/post", {
        method: "POST",
        body: { parent_id: projectId, name: name.trim(), content_md: content, format },
      });
      router.push(`/forum/${post.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create discussion.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field label="Topic" htmlFor="project">
        <select
          id="project"
          value={projectId}
          onChange={(e) => setProjectId(Number(e.target.value))}
          className="w-full rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm outline-none focus:border-accent"
        >
          <option value={0}>General discussion</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              Project: {p.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Title" htmlFor="title">
        <Input
          id="title"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="What is it about?"
          maxLength={200}
          required
        />
      </Field>
      <Field label="Content" htmlFor="content">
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
            id="content"
            value={content}
            onChange={setContent}
            rows={12}
            maxLength={CONTENT_LIMIT}
            placeholder="Write your post…"
            required
            imageUpload
            onError={setError}
          />
        )}
      </Field>
      <FormError>{error}</FormError>
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className={buttonStyles.primary}>
          {busy ? "Posting…" : "Post"}
        </button>
        <FileImportButton
          value={content}
          onChange={setContent}
          format={format}
          onFormatChange={setFormat}
          maxLength={CONTENT_LIMIT}
          htmlUpload={htmlUpload}
          onError={setError}
        />
      </div>
    </form>
  );
}
