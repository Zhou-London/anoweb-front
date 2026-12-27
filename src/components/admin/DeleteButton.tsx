"use client";

import { Trash2 } from "lucide-react";
import ConfirmButton from "@/components/ConfirmDialog";

/** Ghost delete button that asks for confirmation in a dialog. */
export default function DeleteButton({
  onDelete,
  isDisabled,
  what = "this item",
}: {
  onDelete: () => Promise<void>;
  isDisabled?: boolean;
  /** Named in the dialog title. */
  what?: string;
}) {
  return (
    <ConfirmButton
      variant="ghost"
      color="error"
      size="sm"
      isDisabled={isDisabled}
      title={`Delete ${what}?`}
      confirmLabel="Delete"
      onConfirm={onDelete}
      startContent={<Trash2 />}
    >
      Delete
    </ConfirmButton>
  );
}
