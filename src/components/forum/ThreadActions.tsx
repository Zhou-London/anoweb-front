"use client";

import { Pencil, Trash2 } from "lucide-react";
import { toast } from "@nowquant/nqui";
import ConfirmButton from "@/components/ConfirmDialog";
import { useNavigate } from "@/components/Providers";
import { LinkButton } from "@/components/ui";
import { api } from "@/lib/api/client";

// Edit/delete controls, rendered only for the author or an admin.
export default function ThreadActions({ postId }: { postId: number }) {
  const navigate = useNavigate();

  const remove = async () => {
    try {
      await api(`/api/post/${postId}`, { method: "DELETE" });
      navigate("/forum");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete.");
      throw err;
    }
  };

  return (
    <div className="flex items-center gap-2">
      <LinkButton href={`/forum/${postId}/edit`} variant="outline" startContent={<Pencil />}>
        Edit
      </LinkButton>
      <ConfirmButton
        variant="outline"
        color="error"
        title="Delete this discussion?"
        confirmLabel="Delete"
        onConfirm={remove}
        startContent={<Trash2 />}
      >
        Delete
      </ConfirmButton>
    </div>
  );
}
