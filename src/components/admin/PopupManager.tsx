"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { GuestPopupConfig } from "@/lib/api/types";
import { Badge, buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input, Textarea } from "@/components/form";
import { formatDate } from "@/lib/format";

function parseBenefits(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export default function PopupManager({
  initial,
  activeId,
}: {
  initial: GuestPopupConfig[];
  activeId: number | null;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [benefits, setBenefits] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const lines = benefits
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      await api("/api/guest-popup/create", {
        method: "POST",
        body: { title, benefits: JSON.stringify(lines) },
      });
      setTitle("");
      setBenefits("");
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
          <h2 className="text-lg font-semibold">New config</h2>
          <p className="text-sm text-muted">
            Editing is unavailable — create a new config to replace the active
            one.
          </p>
          <Field label="Title" htmlFor="popup-title">
            <Input
              id="popup-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </Field>
          <Field label="Benefits (one per line)" htmlFor="popup-benefits">
            <Textarea
              id="popup-benefits"
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
              rows={4}
            />
          </Field>
          <FormError>{error}</FormError>
          <button type="submit" disabled={busy} className={buttonStyles.primary}>
            Create
          </button>
        </form>
      </Card>

      {initial.length === 0 ? (
        <EmptyState>No configs yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {initial.map((c) => (
            <Card key={c.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 font-medium">
                    <span className="truncate">{c.title}</span>
                    {(c.is_active || c.id === activeId) && <Badge>Active</Badge>}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {parseBenefits(c.benefits).join(" · ") || "No benefits"}
                  </p>
                </div>
                <p className="shrink-0 text-xs text-muted">
                  {formatDate(c.created_at)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
