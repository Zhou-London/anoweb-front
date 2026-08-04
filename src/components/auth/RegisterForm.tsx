"use client";

import { useState } from "react";
import { api } from "@/lib/api/client";
import { buttonStyles } from "@/components/ui";
import { Field, FormError, FormSuccess, Input } from "@/components/form";

export default function RegisterForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api("/api/auth/register", {
        method: "POST",
        body: { username, email, password },
      });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <FormSuccess>
        Account created. Check your email for a verification link, then sign in.
      </FormSuccess>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Username" htmlFor="username">
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoComplete="username"
          required
        />
      </Field>
      <Field label="Email" htmlFor="email">
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />
      </Field>
      <Field label="Password" htmlFor="password">
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          minLength={6}
          required
        />
      </Field>
      <FormError>{error}</FormError>
      <button type="submit" disabled={busy} className={`${buttonStyles.primary} w-full`}>
        {busy ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
