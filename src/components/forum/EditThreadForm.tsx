"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Form, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { ContentFormat, Post } from "@/lib/api/types";
import MarkdownEditor from "@/components/MarkdownEditor";
import FileImportButton from "@/components/FileImportButton";
import HtmlDocCard from "@/components/HtmlDocCard";
import { LinkButton } from "@/components/ui";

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
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) {
      toast.error("Title and content are required.");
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
      toast.error(err instanceof Error ? err.message : "Failed to save.");
      setBusy(false);
    }
  };

  return (
    <Form onSubmit={submit} className="space-y-6">
      <TextField label="Title" value={name} onChange={setName} maxLength={200} isRequired />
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
          isRequired
          imageUpload
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" color="primary" isLoading={busy}>
          Save
        </Button>
        <FileImportButton
          value={content}
          onChange={setContent}
          format={format}
          onFormatChange={setFormat}
          maxLength={CONTENT_LIMIT}
          htmlUpload={htmlUpload}
        />
        <LinkButton href={`/forum/${post.id}`} variant="ghost">
          Cancel
        </LinkButton>
      </div>
    </Form>
  );
}
