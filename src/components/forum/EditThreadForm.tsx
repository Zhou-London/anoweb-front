"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Post } from "@/lib/api/types";
import { buttonStyles } from "@/components/ui";
import { Field, FormError, Input } from "@/components/form";
import MarkdownEditor from "@/components/MarkdownEditor";

const CONTENT_LIMIT = 7500;

export default function EditThreadForm({ post }: { post: Post }) {
  const router = useRouter();
  const [name, setName] = useState(post.name);
  const [content, setContent] = useState(post.content_md);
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
        body: { id: post.id, name: name.trim(), content_md: content },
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
      <Field label="Content (Markdown)" htmlFor="content">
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
      </Field>
      <FormError>{error}</FormError>
      <button type="submit" disabled={busy} className={buttonStyles.primary}>
        {busy ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
