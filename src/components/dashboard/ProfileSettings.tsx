"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api } from "@/lib/api/client";
import { buttonStyles } from "@/components/ui";
import { Field, FormError, FormSuccess, Textarea } from "@/components/form";

export default function ProfileSettings({ initialBio }: { initialBio: string }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [bio, setBio] = useState(initialBio);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const saveBio = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await api("/api/user/profile", { method: "PUT", body: { bio } });
      setSuccess("Saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  };

  const uploadPhoto = async (file: File) => {
    setError("");
    setSuccess("");
    setBusy(true);
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("/api/user/profile/photo", {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Upload failed.");
      }
      setSuccess("Photo updated.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={saveBio} className="space-y-4">
      <Field label="Bio" htmlFor="bio">
        <Textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          placeholder="Tell the community about yourself"
        />
      </Field>
      <input
        ref={fileRef}
        type="file"
        accept="image/*,.svg"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) uploadPhoto(f);
          e.target.value = "";
        }}
      />
      <FormError>{error}</FormError>
      <FormSuccess>{success}</FormSuccess>
      <div className="flex gap-3">
        <button type="submit" disabled={busy} className={buttonStyles.primary}>
          Save
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className={buttonStyles.secondary}
        >
          Change photo
        </button>
      </div>
    </form>
  );
}
