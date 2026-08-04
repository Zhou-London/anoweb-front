"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { MysteryCode } from "@/lib/api/types";
import { Badge, buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input } from "@/components/form";
import { formatDate } from "@/lib/format";

export default function CodesManager({ initial }: { initial: MysteryCode[] }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api("/api/mystery-code/create", { method: "POST", body: { code } });
      setCode("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-lg font-semibold">New code</h2>
          <Field label="Code" htmlFor="code">
            <Input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </Field>
          <FormError>{error}</FormError>
          <button type="submit" disabled={busy} className={buttonStyles.primary}>
            Create
          </button>
        </form>
      </Card>

      {initial.length === 0 ? (
        <EmptyState>No codes yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {initial.map((c) => (
            <Card key={c.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="truncate font-mono text-sm">{c.code}</span>
                  {c.is_used && <Badge>Used</Badge>}
                </div>
                <p className="shrink-0 text-xs text-muted">
                  Used by {c.used_by ?? "—"} · {formatDate(c.created_at)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
