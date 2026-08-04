"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Comment } from "@/lib/api/types";
import { Avatar, buttonStyles } from "@/components/ui";
import { FormError, Textarea } from "@/components/form";
import { formatDate } from "@/lib/format";

const CONTENT_LIMIT = 2000;

interface Viewer {
  id: number;
  isAdmin: boolean;
}

function CommentForm({
  placeholder,
  busy,
  onSubmit,
  onCancel,
  autoFocus,
}: {
  placeholder: string;
  busy: boolean;
  onSubmit: (content: string) => Promise<boolean>;
  onCancel?: () => void;
  autoFocus?: boolean;
}) {
  const [content, setContent] = useState("");

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (await onSubmit(content)) setContent("");
      }}
      className="space-y-2"
    >
      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={3}
        maxLength={CONTENT_LIMIT}
        placeholder={placeholder}
        required
        autoFocus={autoFocus}
      />
      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={busy || !content.trim()}
          className={buttonStyles.primary}
        >
          {busy ? "Posting…" : "Post"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={buttonStyles.ghost}>
            Cancel
          </button>
        )}
        <span className="ml-auto text-xs text-muted">
          {content.length}/{CONTENT_LIMIT}
        </span>
      </div>
    </form>
  );
}

export default function Comments({
  postId,
  viewer,
  initial,
}: {
  postId: number;
  viewer: Viewer | null;
  initial: Comment[];
}) {
  const [comments, setComments] = useState<Comment[]>(initial);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const byId = new Map(comments.map((c) => [c.id, c]));
  const rootOf = (c: Comment): number => {
    let cur = c;
    while (cur.parent_id !== null && byId.has(cur.parent_id)) {
      cur = byId.get(cur.parent_id)!;
    }
    return cur.id;
  };
  const roots = comments.filter((c) => c.parent_id === null);
  const repliesByRoot = new Map<number, Comment[]>();
  for (const c of comments) {
    if (c.parent_id === null) continue;
    const root = rootOf(c);
    if (!repliesByRoot.has(root)) repliesByRoot.set(root, []);
    repliesByRoot.get(root)!.push(c);
  }

  const refetch = async () => {
    try {
      setComments((await api<Comment[] | null>(`/api/comment/post/${postId}`)) ?? []);
    } catch {
      // keep current state
    }
  };

  const submit = async (content: string, parentId: number | null) => {
    setError("");
    setBusy(true);
    try {
      await api("/api/comment", {
        method: "POST",
        body: { post_id: postId, parent_id: parentId, content },
      });
      await refetch();
      setReplyTo(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to post comment.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggleLike = async (id: number) => {
    if (!viewer) return;
    try {
      const res = await api<{ has_liked: boolean; likes_count: number }>(
        `/api/comment/${id}/like`,
        { method: "POST" },
      );
      setComments((prev) =>
        prev.map((c) =>
          c.id === id
            ? { ...c, has_liked: res.has_liked, likes_count: res.likes_count }
            : c,
        ),
      );
    } catch {
      // ignore
    }
  };

  const remove = async (id: number) => {
    setError("");
    setBusy(true);
    try {
      await api(`/api/comment/${id}`, { method: "DELETE" });
      await refetch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete comment.");
    } finally {
      setDeleting(null);
      setBusy(false);
    }
  };

  const renderComment = (c: Comment, isReply: boolean) => {
    const parent = c.parent_id !== null ? byId.get(c.parent_id) : undefined;
    const canDelete = !!viewer && (viewer.isAdmin || viewer.id === c.author_id);
    return (
      <div key={c.id} className={isReply ? "ml-10" : ""}>
        <div className="flex gap-3">
          <Avatar src={c.author_photo} name={c.author_name || "?"} size={isReply ? 26 : 32} />
          <div className="min-w-0 flex-1">
            <p className="text-sm">
              <span className="font-medium">{c.author_name}</span>
              {isReply && parent && parent.parent_id !== null && (
                <span className="text-muted"> ↪ {parent.author_name}</span>
              )}
              <span className="ml-2 text-xs text-muted">
                {formatDate(c.created_at)}
              </span>
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm">{c.content}</p>
            <div className="mt-1.5 flex items-center gap-4 text-xs">
              <button
                type="button"
                onClick={() => toggleLike(c.id)}
                aria-pressed={c.has_liked}
                className={`inline-flex items-center gap-1 transition-colors ${
                  c.has_liked ? "text-accent" : "text-muted hover:text-accent"
                }`}
              >
                <span aria-hidden>{c.has_liked ? "♥" : "♡"}</span>
                {c.likes_count > 0 && c.likes_count}
              </button>
              {viewer && (
                <button
                  type="button"
                  onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}
                  className="text-muted hover:text-accent"
                >
                  Reply
                </button>
              )}
              {canDelete &&
                (deleting === c.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() => remove(c.id)}
                      disabled={busy}
                      className="font-medium text-danger"
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting(null)}
                      className="text-muted"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDeleting(c.id)}
                    className="text-muted hover:text-danger"
                  >
                    Delete
                  </button>
                ))}
            </div>
            {replyTo === c.id && (
              <div className="mt-3">
                <CommentForm
                  placeholder={`Reply to ${c.author_name}…`}
                  busy={busy}
                  onSubmit={(content) => submit(content, c.id)}
                  onCancel={() => setReplyTo(null)}
                  autoFocus
                />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="mt-12 border-t border-border pt-8">
      <h2 className="text-lg font-semibold">
        Comments{comments.length > 0 && ` (${comments.length})`}
      </h2>

      <div className="mt-4">
        {viewer ? (
          <CommentForm
            placeholder="Add a comment…"
            busy={busy}
            onSubmit={(content) => submit(content, null)}
          />
        ) : (
          <p className="text-sm text-muted">
            <Link
              href={`/login?next=/forum/${postId}`}
              className="text-accent hover:underline"
            >
              Sign in
            </Link>{" "}
            to join the discussion.
          </p>
        )}
        <div className="mt-2">
          <FormError>{error}</FormError>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {roots.map((root) => (
          <div key={root.id} className="space-y-4">
            {renderComment(root, false)}
            {(repliesByRoot.get(root.id) ?? []).map((reply) =>
              renderComment(reply, true),
            )}
          </div>
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-muted">No comments yet. Be the first.</p>
        )}
      </div>
    </section>
  );
}
