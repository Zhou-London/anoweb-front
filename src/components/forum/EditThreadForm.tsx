"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { ContentFormat, Post } from "@/lib/api/types";
import { buttonStyles } from "@/components/ui";
import { Field, FormError, Input } from "@/components/form";
import MarkdownEditor from "@/components/MarkdownEditor";
import FileImportButton from "@/components/FileImportButton";
import HtmlDocCard from "@/components/HtmlDocCard";

const CONTENT_LIMIT = 30000;

export default function EditThreadForm({
  post,
  htmlUpload = false,
}: {
  post: Post;
  /** Admin viewers may attach a raw HTML document as the post body. */
  htmlUpload?: boolean;
}) {
  const router = useRouter();
  const [name, setName] = useState(post.name);
  const [content, setContent] = useState(post.content_md);
  const [format, setFormat] = useState<ContentFormat>(post.format ?? "markdown");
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
      await api("/api/post", {
        method: "PUT",
        body: { id: post.id, name: name.trim(), content_md: content, format },
      });
      router.push(`/forum/${post.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field label="Title" htmlFor="title">
        <Input
          id="title"
          value={name}
          onChange={(e) => setName(e.target.value)}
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
            required
            imageUpload
            onError={setError}
          />
        )}
      </Field>
      <FormError>{error}</FormError>
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className={buttonStyles.primary}>
          {busy ? "Saving…" : "Save"}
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
