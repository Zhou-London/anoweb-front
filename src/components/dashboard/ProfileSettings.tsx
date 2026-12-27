"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Camera } from "lucide-react";
import { Button, Form, TextArea, UploadButton, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";

export default function ProfileSettings({ initialBio }: { initialBio: string }) {
  const router = useRouter();
  const [bio, setBio] = useState(initialBio);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const saveBio = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/user/profile", { method: "PUT", body: { bio } });
      toast.success("Saved");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  };

  const uploadPhoto = async (file: File) => {
    setUploading(true);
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
      toast.success("Photo updated");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Form onSubmit={saveBio} className="space-y-4">
      <TextArea
        label="Bio"
        value={bio}
        onChange={setBio}
        rows={3}
        placeholder="Tell the community about yourself"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" color="primary" isLoading={busy}>
          Save
        </Button>
        <UploadButton
          variant="outline"
          accept={["image/*", ".svg"]}
          isLoading={uploading}
          onSelect={([file]) => {
            if (file) uploadPhoto(file);
          }}
          startContent={<Camera />}
        >
          Change photo
        </UploadButton>
      </div>
    </Form>
  );
}
