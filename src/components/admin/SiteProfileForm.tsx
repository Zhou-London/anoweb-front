"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api/client";
import type { Profile } from "@/lib/api/types";
import { buttonStyles } from "@/components/ui";
import { Field, FormError, FormSuccess, Input, Textarea } from "@/components/form";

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
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const body = { name, email, github, linkedin, bio };
      if (initial) {
        await api("/api/profile", {
          method: "PUT",
          body: { id: initial.id, ...body },
        });
      } else {
        await api("/api/profile", { method: "POST", body });
      }
      setSuccess("Saved.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="profile-name">
          <Input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </Field>
        <Field label="Email" htmlFor="profile-email">
          <Input
            id="profile-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="GitHub" htmlFor="profile-github">
          <Input
            id="profile-github"
            value={github}
            onChange={(e) => setGithub(e.target.value)}
            placeholder="https://"
          />
        </Field>
        <Field label="LinkedIn" htmlFor="profile-linkedin">
          <Input
            id="profile-linkedin"
            value={linkedin}
            onChange={(e) => setLinkedin(e.target.value)}
            placeholder="https://"
          />
        </Field>
      </div>
      <Field label="Bio" htmlFor="profile-bio">
        <Textarea
          id="profile-bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
        />
      </Field>
      <FormError>{error}</FormError>
      <FormSuccess>{success}</FormSuccess>
      <button type="submit" disabled={busy} className={buttonStyles.primary}>
        Save
      </button>
    </form>
  );
}
