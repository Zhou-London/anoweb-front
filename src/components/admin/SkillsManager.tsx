"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { NumberField, TextArea, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { CoreSkill } from "@/lib/api/types";
import ManagerForm from "./ManagerForm";
import ManagerList from "./ManagerList";

export default function SkillsManager({ initial }: { initial: CoreSkill[] }) {
  const router = useRouter();
  const items = useMemo(
    () => [...initial].sort((a, b) => a.order_index - b.order_index),
    [initial],
  );

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [bullets, setBullets] = useState("");
  const [orderIndex, setOrderIndex] = useState(initial.length);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setName("");
    setBullets("");
    setOrderIndex(items.length);
  };

  const startEdit = (s: CoreSkill) => {
    setEditingId(s.id);
    setName(s.name);
    setBullets((s.bullet_points ?? []).join("\n"));
    setOrderIndex(s.order_index);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = {
        name,
        bullet_points: bullets
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        order_index: orderIndex,
      };
      if (editingId !== null) {
        await api("/api/core-skill", { method: "PUT", body: { id: editingId, ...body } });
      } else {
        await api("/api/core-skill", { method: "POST", body });
      }
      toast.success("Saved");
      reset();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: number) => {
    try {
      await api(`/api/core-skill/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete.");
      throw err;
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
    setBusy(true);
    try {
      await api("/api/core-skill/update-order", { method: "POST", body: order });
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reorder.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <ManagerForm
        what="skill"
        editing={editingId !== null}
        busy={busy}
        onSubmit={submit}
        onCancel={reset}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Name" value={name} onChange={setName} isRequired />
          <NumberField label="Order" value={orderIndex} onChange={setOrderIndex} minValue={0} />
        </div>
        <TextArea
          label="Bullet points"
          description="One per line"
          value={bullets}
          onChange={setBullets}
          rows={4}
        />
      </ManagerForm>

      <ManagerList
        what="this skill"
        empty="No skills yet"
        busy={busy}
        rows={items.map((s) => ({
          id: s.id,
          title: s.name,
          description: (s.bullet_points ?? []).join(" · ") || undefined,
        }))}
        onEdit={(row) => {
          const s = items.find((x) => x.id === row.id);
          if (s) startEdit(s);
        }}
        onDelete={remove}
        onMove={move}
      />
    </div>
  );
}
