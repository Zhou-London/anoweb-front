"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { buttonStyles } from "@/components/ui";
import { FormError, FormSuccess, Input } from "@/components/form";

export default function MysteryCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await api<{ message: string }>("/api/mystery-code/verify", {
        method: "POST",
        body: { code: code.trim() },
      });
      setSuccess(res.message);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid code.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <p className="text-sm text-muted">Found a mystery code? Redeem it here.</p>
      <div className="flex gap-3">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code"
          required
        />
        <button type="submit" disabled={busy} className={buttonStyles.secondary}>
          Redeem
        </button>
      </div>
      <FormError>{error}</FormError>
      <FormSuccess>{success}</FormSuccess>
    </form>
  );
}
