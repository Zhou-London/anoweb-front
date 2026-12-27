"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Trash2 } from "lucide-react";
import { Button, toast } from "@nowquant/nqui";
import ConfirmButton from "@/components/ConfirmDialog";
import { api } from "@/lib/api/client";

export default function AccountActions() {
  const router = useRouter();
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
    try {
      await api("/api/auth/delete-account", { method: "DELETE" });
      router.push("/");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete account.");
      throw err;
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onPress={logout} isLoading={busy} startContent={<LogOut />}>
        Sign out
      </Button>
      <ConfirmButton
        variant="outline"
        color="error"
        title="Delete your account?"
        description="Your account, sessions, activity records and likes are removed. This cannot be undone."
        confirmLabel="Delete account"
        onConfirm={deleteAccount}
        isDisabled={busy}
        startContent={<Trash2 />}
      >
        Delete account
      </ConfirmButton>
    </div>
  );
}
