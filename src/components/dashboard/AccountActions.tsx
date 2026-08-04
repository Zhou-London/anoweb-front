"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { buttonStyles } from "@/components/ui";
import { FormError } from "@/components/form";

export default function AccountActions() {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const logout = async () => {
    setBusy(true);
    try {
      await api("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } catch {
      setBusy(false);
    }
  };

  const deleteAccount = async () => {
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/delete-account", { method: "DELETE" });
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete account.");
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={logout}
          disabled={busy}
          className={buttonStyles.secondary}
        >
          Sign out
        </button>
        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={busy}
            className={buttonStyles.danger}
          >
            Delete account
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={deleteAccount}
              disabled={busy}
              className={`${buttonStyles.danger} !bg-danger !text-white`}
            >
              Confirm delete — this is permanent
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
