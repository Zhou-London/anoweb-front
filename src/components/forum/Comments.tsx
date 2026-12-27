"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { Avatar, Button, EmptyState, Link, ToggleButton, toast } from "@nowquant/nqui";
import { Composer } from "@nowquant/nqui/editor";
import ConfirmButton from "@/components/ConfirmDialog";
import Markdown from "@/components/Markdown";
import { api } from "@/lib/api/client";
import type { Comment } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

interface Viewer {
  id: number;
  isAdmin: boolean;
}

/** Reply box: the composer with every control off is the reply-box shape.
 * Controlled, so a failed submit keeps the draft. */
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
  const [draft, setDraft] = useState("");

  return (
    <Composer
      aria-label={placeholder}
      placeholder={placeholder}
      value={draft}
      onChange={setDraft}
      formatting={false}
      attachments={false}
      submitOnEnter
      size="sm"
      minRows={2}
      autoFocus={autoFocus}
      isSubmitting={busy}
      submitLabel="Post"
      onSubmit={async ({ value }) => {
        if (await onSubmit(value)) setDraft("");
      }}
      toolbarEnd={
        onCancel && (
          <Button variant="ghost" size="sm" onPress={onCancel}>
            Cancel
          </Button>
        )
      }
    />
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
      toast.error(err instanceof Error ? err.message : "Failed to post comment.");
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
    try {
      await api(`/api/comment/${id}`, { method: "DELETE" });
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete comment.");
      throw err;
    }
  };

  const renderComment = (c: Comment, isReply: boolean) => {
    const parent = c.parent_id !== null ? byId.get(c.parent_id) : undefined;
    const canDelete = !!viewer && (viewer.isAdmin || viewer.id === c.author_id);
    return (
      <div key={c.id} className={isReply ? "ml-12" : ""}>
        <div className="flex gap-4">
          <Avatar
            src={c.author_photo || undefined}
            name={c.author_name || "?"}
            size={isReply ? "xs" : "sm"}
          />
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-2 text-sm">
              <span className="font-medium">{c.author_name}</span>
              {isReply && parent && parent.parent_id !== null && (
                <span className="text-muted">↪ {parent.author_name}</span>
              )}
              <span className="text-xs text-subtle">{formatDate(c.created_at)}</span>
            </p>
            <Markdown breaks className="mt-1 text-sm">
              {c.content}
            </Markdown>
            <div className="mt-1 flex items-center gap-1">
              <ToggleButton
                variant="soft"
                color="primary"
                size="sm"
                radius="full"
                isSelected={c.has_liked}
                onChange={() => toggleLike(c.id)}
                isDisabled={!viewer}
                aria-label={c.has_liked ? "Unlike" : "Like"}
              >
                <Heart className={c.has_liked ? "fill-current" : undefined} />
                {c.likes_count > 0 && <span className="numeric">{c.likes_count}</span>}
              </ToggleButton>
              {viewer && (
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => setReplyTo(replyTo === c.id ? null : c.id)}
                >
                  Reply
                </Button>
              )}
              {canDelete && (
                <ConfirmButton
                  variant="ghost"
                  color="error"
                  size="sm"
                  title="Delete this comment?"
                  confirmLabel="Delete"
                  onConfirm={() => remove(c.id)}
                >
                  Delete
                </ConfirmButton>
              )}
            </div>
            {replyTo === c.id && (
              <div className="mt-4">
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
      <h2 className="flex items-center gap-2 text-xl font-semibold">
        Comments
        {comments.length > 0 && <span className="numeric text-muted">{comments.length}</span>}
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
            <Link href={`/login?next=/forum/${postId}`} variant="primary">
              Sign in
            </Link>{" "}
            to join the discussion.
          </p>
        )}
      </div>

      <div className="mt-8 space-y-6">
        {roots.map((root) => (
          <div key={root.id} className="space-y-4">
            {renderComment(root, false)}
            {(repliesByRoot.get(root.id) ?? []).map((reply) =>
              renderComment(reply, true),
            )}
          </div>
        ))}
        {comments.length === 0 && <EmptyState size="sm" title="No comments yet" />}
      </div>
    </section>
  );
}
