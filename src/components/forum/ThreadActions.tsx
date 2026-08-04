"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { buttonStyles } from "@/components/ui";
import { FormError } from "@/components/form";

// Edit/delete controls, rendered only for the author or an admin.
export default function ThreadActions({ postId }: { postId: number }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      await api(`/api/post/${postId}`, { method: "DELETE" });
      router.push("/forum");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Link href={`/forum/${postId}/edit`} className={buttonStyles.ghost}>
          Edit
        </Link>
        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={`${buttonStyles.ghost} !text-danger`}
          >
            Delete
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={remove}
              disabled={busy}
              className={`${buttonStyles.danger}`}
            >
              Confirm delete
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={busy}
              className={buttonStyles.ghost}
            >
              Cancel
            </button>
          </>
        )}
      </div>
      <FormError>{error}</FormError>
    </div>
  );
}
