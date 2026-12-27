"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { CalendarDate } from "@internationalized/date";
import { Checkbox, DatePicker, NumberField, TextArea, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { Experience } from "@/lib/api/types";
import { fromCalendarDate, toCalendarDate } from "@/lib/date";
import { formatMonth } from "@/lib/format";
import ImageField from "./ImageField";
import ManagerForm from "./ManagerForm";
import ManagerList from "./ManagerList";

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
  const [startDate, setStartDate] = useState<CalendarDate | null>(null);
  const [endDate, setEndDate] = useState<CalendarDate | null>(null);
  const [present, setPresent] = useState(false);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [orderIndex, setOrderIndex] = useState(initial.length);
  const [bullets, setBullets] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setCompany("");
    setPosition("");
    setStartDate(null);
    setEndDate(null);
    setPresent(false);
    setDescription("");
    setImageUrl("");
    setOrderIndex(items.length);
    setBullets("");
  };

  const startEdit = (x: Experience) => {
    setEditingId(x.id);
    setCompany(x.company);
    setPosition(x.position);
    setStartDate(toCalendarDate(x.start_date));
    setEndDate(toCalendarDate(x.end_date));
    setPresent(x.present);
    setDescription(x.description);
    setImageUrl(x.image_url);
    setOrderIndex(x.order_index);
    setBullets((x.bullet_points ?? []).join("\n"));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = {
        company,
        position,
        start_date: fromCalendarDate(startDate),
        end_date: present ? "" : fromCalendarDate(endDate),
        present,
        description,
        image_url: imageUrl,
        order_index: orderIndex,
        bullet_points: bullets
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId !== null) {
        await api("/api/experience", { method: "PUT", body: { id: editingId, ...body } });
      } else {
        await api("/api/experience", { method: "POST", body });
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
      await api(`/api/experience/${id}`, { method: "DELETE" });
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
    const order = items.map((x) => ({ id: x.id, order_index: x.order_index }));
    [order[i].order_index, order[j].order_index] = [
      order[j].order_index,
      order[i].order_index,
    ];
    setBusy(true);
    try {
      await api("/api/experience/order", { method: "PUT", body: order });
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
        what="experience"
        editing={editingId !== null}
        busy={busy}
        onSubmit={submit}
        onCancel={reset}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="Company" value={company} onChange={setCompany} isRequired />
          <TextField label="Position" value={position} onChange={setPosition} isRequired />
          <DatePicker label="Start date" value={startDate} onChange={setStartDate} isRequired />
          <DatePicker
            label="End date"
            value={present ? null : endDate}
            onChange={setEndDate}
            isDisabled={present}
          />
        </div>
        <Checkbox isSelected={present} onChange={setPresent}>
          Present
        </Checkbox>
        <TextArea label="Description" value={description} onChange={setDescription} rows={3} />
        <TextArea
          label="Bullet points"
          description="One per line"
          value={bullets}
          onChange={setBullets}
          rows={4}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <ImageField value={imageUrl} onChange={setImageUrl} />
          <NumberField label="Order" value={orderIndex} onChange={setOrderIndex} minValue={0} />
        </div>
      </ManagerForm>

      <ManagerList
        what="this experience"
        empty="No experiences yet"
        busy={busy}
        rows={items.map((x) => ({
          id: x.id,
          title: `${x.position} · ${x.company}`,
          description: `${formatMonth(x.start_date)} – ${formatMonth(x.end_date, x.present)}`,
        }))}
        onEdit={(row) => {
          const x = items.find((e) => e.id === row.id);
          if (x) startEdit(x);
        }}
        onDelete={remove}
        onMove={move}
      />
    </div>
  );
}
