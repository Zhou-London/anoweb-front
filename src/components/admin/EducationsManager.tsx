"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Education } from "@/lib/api/types";
import { buttonStyles, Card, EmptyState } from "@/components/ui";
import { Field, FormError, Input, Textarea } from "@/components/form";
import { formatMonth } from "@/lib/format";
import DeleteButton from "./DeleteButton";
import ImageField from "./ImageField";

export default function EducationsManager({
  initial,
}: {
  initial: Education[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [school, setSchool] = useState("");
  const [degree, setDegree] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [link, setLink] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [bullets, setBullets] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setEditingId(null);
    setSchool("");
    setDegree("");
    setStartDate("");
    setEndDate("");
    setLink("");
    setImageUrl("");
    setBullets("");
  };

  const startEdit = (x: Education) => {
    setError("");
    setEditingId(x.id);
    setSchool(x.school);
    setDegree(x.degree);
    setStartDate(x.start_date?.slice(0, 10) ?? "");
    setEndDate(x.end_date?.slice(0, 10) ?? "");
    setLink(x.link);
    setImageUrl(x.image_url);
    setBullets((x.bullet_points ?? []).join("\n"));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const body = {
        school,
        degree,
        start_date: startDate,
        end_date: endDate,
        link,
        image_url: imageUrl,
        bullet_points: bullets
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId !== null) {
        await api("/api/education", {
          method: "PUT",
          body: { id: editingId, ...body },
        });
      } else {
        await api("/api/education", { method: "POST", body });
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
      await api(`/api/education/${id}`, { method: "DELETE" });
      if (editingId === id) reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete.");
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <form onSubmit={submit} className="space-y-4">
          <h2 className="text-lg font-semibold">
            {editingId !== null ? "Edit education" : "New education"}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="School" htmlFor="edu-school">
              <Input
                id="edu-school"
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                required
              />
            </Field>
            <Field label="Degree" htmlFor="edu-degree">
              <Input
                id="edu-degree"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                required
              />
            </Field>
            <Field label="Start date" htmlFor="edu-start">
              <Input
                id="edu-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </Field>
            <Field label="End date" htmlFor="edu-end">
              <Input
                id="edu-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </Field>
          </div>
          <Field label="Link" htmlFor="edu-link">
            <Input
              id="edu-link"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="https://"
            />
          </Field>
          <Field label="Bullet points (one per line)" htmlFor="edu-bullets">
            <Textarea
              id="edu-bullets"
              value={bullets}
              onChange={(e) => setBullets(e.target.value)}
              rows={4}
            />
          </Field>
          <ImageField
            id="edu-image"
            value={imageUrl}
            onChange={setImageUrl}
            onError={setError}
          />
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

      {initial.length === 0 ? (
        <EmptyState>No education entries yet.</EmptyState>
      ) : (
        <div className="space-y-3">
          {initial.map((x) => (
            <Card key={x.id} className="!p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium">
                    {x.school} · {x.degree}
                  </p>
                  <p className="text-xs text-muted">
                    {formatMonth(x.start_date)} – {formatMonth(x.end_date)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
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
