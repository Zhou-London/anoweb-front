"use client";

import { useState } from "react";
import { Alert, Button, Form, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import { LinkButton } from "@/components/ui";

export default function RegisterForm() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/auth/register", {
        method: "POST",
        body: { username, email, password },
      });
      setDone(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <Alert
        color="success"
        title="Account created"
        description="Check your email for a verification link, then sign in."
        actions={<LinkButton href="/login" size="sm">Sign in</LinkButton>}
      />
    );
  }

  return (
    <Form onSubmit={submit} className="space-y-4">
      <TextField
        label="Username"
        name="username"
        value={username}
        onChange={setUsername}
        autoComplete="username"
        isRequired
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        value={email}
        onChange={setEmail}
        autoComplete="email"
        isRequired
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        value={password}
        onChange={setPassword}
        autoComplete="new-password"
        minLength={6}
        isRequired
      />
      <Button type="submit" color="primary" fullWidth isLoading={busy}>
        Create account
      </Button>
    </Form>
  );
}
