"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { CoreSkill } from "@/lib/api/types";
import { buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input, Textarea } from "@/components/form";
import DeleteButton from "./DeleteButton";

export default function SkillsManager({ initial }: { initial: CoreSkill[] }) {
  const router = useRouter();
  const items = useMemo(
    () => [...initial].sort((a, b) => a.order_index - b.order_index),
    [initial],
  );

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [bullets, setBullets] = useState("");
  const [orderIndex, setOrderIndex] = useState(String(initial.length));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setName("");
    setBullets("");
    setOrderIndex(String(items.length));
  };

  const startEdit = (s: CoreSkill) => {
    setError("");
    setEditingId(s.id);
    setName(s.name);
    setBullets((s.bullet_points ?? []).join("\n"));
    setOrderIndex(String(s.order_index));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = {
        name,
        bullet_points: bullets
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        order_index: Number(orderIndex),
      };
      if (editingId !== null) {
        await api("/api/core-skill", {
          method: "PUT",
          body: { id: editingId, ...body },
        });
      } else {
        await api("/api/core-skill", { method: "POST", body });
      }
      reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    setError("");
    try {
      await api(`/api/core-skill/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const order = items.map((s) => ({ ...s }));
    [order[i].order_index, order[j].order_index] = [
      order[j].order_index,
      order[i].order_index,
    ];
    setError("");
    setBusy(true);
    try {
      await api("/api/core-skill/update-order", { method: "POST", body: order });
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reorder.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-lg font-semibold">
            {editingId !== null ? "Edit skill" : "New skill"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" htmlFor="skill-name">
              <Input
                id="skill-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Field>
            <Field label="Order" htmlFor="skill-order">
              <Input
                id="skill-order"
                type="number"
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Bullet points (one per line)" htmlFor="skill-bullets">
            <Textarea
              id="skill-bullets"
              value={bullets}
              onChange={(e) => setBullets(e.target.value)}
              rows={4}
            />
          </Field>
          <FormError>{error}</FormError>
          <div className="flex gap-3">
            <button type="submit" disabled={busy} className={buttonStyles.primary}>
              {editingId !== null ? "Save" : "Create"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={reset}
                disabled={busy}
                className={buttonStyles.ghost}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </Card>

      {items.length === 0 ? (
        <EmptyState>No skills yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {items.map((s, i) => (
            <Card key={s.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">{s.name}</p>
                  <p className="truncate text-xs text-muted">
                    {(s.bullet_points ?? []).join(" · ")}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label="Move up"
                    onClick={() => move(i, -1)}
                    disabled={busy || i === 0}
                    className={buttonStyles.ghost}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    onClick={() => move(i, 1)}
                    disabled={busy || i === items.length - 1}
                    className={buttonStyles.ghost}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(s)}
                    disabled={busy}
                    className={buttonStyles.ghost}
                  >
                    Edit
                  </button>
                  <DeleteButton onDelete={() => remove(s.id)} disabled={busy} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
