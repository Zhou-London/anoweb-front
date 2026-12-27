"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import { Button, Form, TextField, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";

export default function MysteryCodeForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api<{ message: string }>("/api/mystery-code/verify", {
        method: "POST",
        body: { code: code.trim() },
      });
      toast.success(res.message);
      setCode("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid code.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Form onSubmit={submit} className="flex items-end gap-2">
      <TextField
        aria-label="Mystery code"
        value={code}
        onChange={setCode}
        placeholder="Code"
        startContent={<KeyRound />}
        className="min-w-0 flex-1"
        isRequired
      />
      <Button type="submit" variant="outline" isLoading={busy}>
        Redeem
      </Button>
    </Form>
  );
}
