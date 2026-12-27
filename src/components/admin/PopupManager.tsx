"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CardRow, CardStack, Chip, EmptyState, TextArea, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { GuestPopupConfig } from "@/lib/api/types";
import { formatDate } from "@/lib/format";
import ManagerForm from "./ManagerForm";

function parseBenefits(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

// Configs are immutable on the backend: a new one replaces the active one.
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
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      toast.success("Config created");
      setTitle("");
      setBenefits("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <ManagerForm what="config" editing={false} busy={busy} onSubmit={submit}>
        <TextField label="Title" value={title} onChange={setTitle} isRequired />
        <TextArea
          label="Benefits"
          description="One per line"
          value={benefits}
          onChange={setBenefits}
          rows={4}
        />
      </ManagerForm>

      {initial.length === 0 ? (
        <EmptyState size="sm" title="No configs yet" />
      ) : (
        <CardStack gap="sm">
          {initial.map((c) => (
            <CardRow
              key={c.id}
              size="sm"
              title={
                <>
                  <span className="truncate">{c.title}</span>
                  {(c.is_active || c.id === activeId) && (
                    <Chip color="success" variant="dot" size="sm">
                      Active
                    </Chip>
                  )}
                </>
              }
              description={parseBenefits(c.benefits).join(" · ") || undefined}
              endContent={<span className="text-xs text-subtle">{formatDate(c.created_at)}</span>}
            />
          ))}
        </CardStack>
      )}
    </div>
  );
}
