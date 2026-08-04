"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { api } from "@/lib/api/client";
import type { Experience } from "@/lib/api/types";
import { buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input, Label, Textarea } from "@/components/form";
import { formatMonth } from "@/lib/format";
import DeleteButton from "./DeleteButton";
import ImageField from "./ImageField";

export default function ExperiencesManager({
  initial,
}: {
  initial: Experience[];
}) {
  const router = useRouter();
  const items = useMemo(
    () => [...initial].sort((a, b) => a.order_index - b.order_index),
    [initial],
  );

  const [editingId, setEditingId] = useState<number | null>(null);
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [present, setPresent] = useState(false);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [orderIndex, setOrderIndex] = useState(String(initial.length));
  const [bullets, setBullets] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setCompany("");
    setPosition("");
    setStartDate("");
    setEndDate("");
    setPresent(false);
    setDescription("");
    setImageUrl("");
    setOrderIndex(String(items.length));
    setBullets("");
  };

  const startEdit = (x: Experience) => {
    setError("");
    setEditingId(x.id);
    setCompany(x.company);
    setPosition(x.position);
    setStartDate(x.start_date?.slice(0, 10) ?? "");
    setEndDate(x.end_date?.slice(0, 10) ?? "");
    setPresent(x.present);
    setDescription(x.description);
    setImageUrl(x.image_url);
    setOrderIndex(String(x.order_index));
    setBullets((x.bullet_points ?? []).join("\n"));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = {
        company,
        position,
        start_date: startDate,
        end_date: present ? "" : endDate,
        present,
        description,
        image_url: imageUrl,
        order_index: Number(orderIndex),
        bullet_points: bullets
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId !== null) {
        await api("/api/experience", {
          method: "PUT",
          body: { id: editingId, ...body },
        });
      } else {
        await api("/api/experience", { method: "POST", body });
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
      await api(`/api/experience/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const order = items.map((x) => ({ id: x.id, order_index: x.order_index }));
    [order[i].order_index, order[j].order_index] = [
      order[j].order_index,
      order[i].order_index,
    ];
    setError("");
    setBusy(true);
    try {
      await api("/api/experience/order", { method: "PUT", body: order });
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
            {editingId !== null ? "Edit experience" : "New experience"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Company" htmlFor="exp-company">
              <Input
                id="exp-company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
            </Field>
            <Field label="Position" htmlFor="exp-position">
              <Input
                id="exp-position"
                value={position}
                onChange={(e) => setPosition(e.target.value)}
                required
              />
            </Field>
            <Field label="Start date" htmlFor="exp-start">
              <Input
                id="exp-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
              />
            </Field>
            <Field label="End date" htmlFor="exp-end">
              <Input
                id="exp-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disabled={present}
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={present}
              onChange={(e) => setPresent(e.target.checked)}
            />
            Present
          </label>
          <Field label="Description" htmlFor="exp-description">
            <Textarea
              id="exp-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </Field>
          <Field label="Bullet points (one per line)" htmlFor="exp-bullets">
            <Textarea
              id="exp-bullets"
              value={bullets}
              onChange={(e) => setBullets(e.target.value)}
              rows={4}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageField
              id="exp-image"
              value={imageUrl}
              onChange={setImageUrl}
              onError={setError}
            />
            <div>
              <Label htmlFor="exp-order">Order</Label>
              <Input
                id="exp-order"
                type="number"
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
              />
            </div>
          </div>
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
        <EmptyState>No experiences yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {items.map((x, i) => (
            <Card key={x.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {x.position} · {x.company}
                  </p>
                  <p className="text-xs text-muted">
                    {formatMonth(x.start_date)} –{" "}
                    {formatMonth(x.end_date, x.present)}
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
                    onClick={() => startEdit(x)}
                    disabled={busy}
                    className={buttonStyles.ghost}
                  >
                    Edit
                  </button>
                  <DeleteButton onDelete={() => remove(x.id)} disabled={busy} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
