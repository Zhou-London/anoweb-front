"use client";

import { useState } from "react";
import { buttonStyles } from "@/components/ui";

/** Two-click delete: first click asks to confirm, second runs onDelete. */
export default function DeleteButton({
  onDelete,
  disabled,
}: {
  onDelete: () => Promise<void>;
  disabled?: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={disabled}
        className={buttonStyles.danger}
      >
        Delete
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={async () => {
          setBusy(true);
          try {
            await onDelete();
          } finally {
            setBusy(false);
            setConfirming(false);
          }
        }}
        disabled={disabled || busy}
        className={`${buttonStyles.danger} !bg-danger !text-white`}
      >
        Confirm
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
  );
}
