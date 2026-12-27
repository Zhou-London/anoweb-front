"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound } from "lucide-react";
import {
  Button,
  Card,
  CardBody,
  CardRow,
  CardStack,
  Chip,
  Code,
  EmptyState,
  Form,
  TextField,
  toast,
} from "@nowquant/nqui";
import { api } from "@/lib/api/client";
import type { MysteryCode } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export default function CodesManager({ initial }: { initial: MysteryCode[] }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api("/api/mystery-code/create", { method: "POST", body: { code } });
      toast.success("Code created");
      setCode("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardBody>
          <Form onSubmit={submit} className="flex items-end gap-2">
            <TextField
              label="New code"
              value={code}
              onChange={setCode}
              startContent={<KeyRound />}
              className="min-w-0 flex-1"
              isRequired
            />
            <Button type="submit" color="primary" isLoading={busy}>
              Create
            </Button>
          </Form>
        </CardBody>
      </Card>

      {initial.length === 0 ? (
        <EmptyState size="sm" title="No codes yet" />
      ) : (
        <CardStack gap="sm">
          {initial.map((c) => (
            <CardRow
              key={c.id}
              size="sm"
              title={
                <>
                  <Code>{c.code}</Code>
                  {c.is_used && (
                    <Chip color="success" size="sm">
                      Used
                    </Chip>
                  )}
                </>
              }
              description={`Used by ${c.used_by ?? "—"} · ${formatDate(c.created_at)}`}
            />
          ))}
        </CardStack>
      )}
    </div>
  );
}
