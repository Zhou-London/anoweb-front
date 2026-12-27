"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Form, TextArea, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { Profile } from "@/lib/api/types";

export default function SiteProfileForm({
  initial,
}: {
  initial: Profile | null;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [github, setGithub] = useState(initial?.github ?? "");
  const [linkedin, setLinkedin] = useState(initial?.linkedin ?? "");
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = { name, email, github, linkedin, bio };
      if (initial) {
        await api("/api/profile", { method: "PUT", body: { id: initial.id, ...body } });
      } else {
        await api("/api/profile", { method: "POST", body });
      }
      toast.success("Saved");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Name" value={name} onChange={setName} isRequired />
        <TextField label="Email" type="email" value={email} onChange={setEmail} />
        <TextField label="GitHub" type="url" value={github} onChange={setGithub} placeholder="https://" />
        <TextField label="LinkedIn" type="url" value={linkedin} onChange={setLinkedin} placeholder="https://" />
      </div>
      <TextArea label="Bio" value={bio} onChange={setBio} rows={4} />
      <div className="pt-2">
        <Button type="submit" color="primary" isLoading={busy}>
          Save
        </Button>
      </div>
    </Form>
  );
}
