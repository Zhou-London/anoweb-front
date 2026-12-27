"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CalendarDate } from "@internationalized/date";
import { DatePicker, TextArea, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { Education } from "@/lib/api/types";
import { fromCalendarDate, toCalendarDate } from "@/lib/date";
import { formatMonth } from "@/lib/format";
import ImageField from "./ImageField";
import ManagerForm from "./ManagerForm";
import ManagerList from "./ManagerList";

export default function EducationsManager({
  initial,
}: {
  initial: Education[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [school, setSchool] = useState("");
  const [degree, setDegree] = useState("");
  const [startDate, setStartDate] = useState<CalendarDate | null>(null);
  const [endDate, setEndDate] = useState<CalendarDate | null>(null);
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [bullets, setBullets] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setSchool("");
    setDegree("");
    setStartDate(null);
    setEndDate(null);
    setLink("");
    setImageUrl("");
    setBullets("");
  };

  const startEdit = (x: Education) => {
    setEditingId(x.id);
    setSchool(x.school);
    setDegree(x.degree);
    setStartDate(toCalendarDate(x.start_date));
    setEndDate(toCalendarDate(x.end_date));
    setLink(x.link);
    setImageUrl(x.image_url);
    setBullets((x.bullet_points ?? []).join("\n"));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = {
        school,
        degree,
        start_date: fromCalendarDate(startDate),
        end_date: fromCalendarDate(endDate),
        link,
        image_url: imageUrl,
        bullet_points: bullets
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId !== null) {
        await api("/api/education", { method: "PUT", body: { id: editingId, ...body } });
      } else {
        await api("/api/education", { method: "POST", body });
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
      await api(`/api/education/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete.");
      throw err;
    }
  };

  return (
    <div className="space-y-6">
      <ManagerForm
        what="education"
        editing={editingId !== null}
        busy={busy}
        onSubmit={submit}
        onCancel={reset}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField label="School" value={school} onChange={setSchool} isRequired />
          <TextField label="Degree" value={degree} onChange={setDegree} isRequired />
          <DatePicker label="Start date" value={startDate} onChange={setStartDate} />
          <DatePicker label="End date" value={endDate} onChange={setEndDate} />
        </div>
        <TextField label="Link" type="url" value={link} onChange={setLink} placeholder="https://" />
        <TextArea
          label="Bullet points"
          description="One per line"
          value={bullets}
          onChange={setBullets}
          rows={4}
        />
        <ImageField value={imageUrl} onChange={setImageUrl} />
      </ManagerForm>

      <ManagerList
        what="this entry"
        empty="No education entries yet"
        busy={busy}
        rows={initial.map((x) => ({
          id: x.id,
          title: `${x.school} · ${x.degree}`,
          description: `${formatMonth(x.start_date)} – ${formatMonth(x.end_date)}`,
        }))}
        onEdit={(row) => {
          const x = initial.find((e) => e.id === row.id);
          if (x) startEdit(x);
        }}
        onDelete={remove}
      />
    </div>
  );
}
