"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Copy, KeyRound } from "lucide-react";
import {
  Alert,
  Button,
  Cell,
  Chip,
  Code,
  Column,
  EmptyState,
  Form,
  IconButton,
  Row,
  Table,
  TableBody,
  TableContainer,
  TableHeader,
  TextField,
  toast,
} from "@nowquant/nqui";
import ConfirmButton from "@/components/ConfirmDialog";
import { api } from "@/lib/api/client";
import type { ApiToken } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

const MCP_URL = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/api/mcp`;

/** Mint, list and revoke bearer tokens for the MCP endpoint. */
export default function ApiTokens({ initial }: { initial: ApiToken[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [secret, setSecret] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api<{ secret: string }>("/api/auth/tokens", {
        method: "POST",
        body: { name: name.trim() },
      });
      setSecret(res.secret);
      setCopied(false);
      setName("");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create token.");
    } finally {
      setBusy(false);
    }
  };

  const revoke = async (id: number) => {
    try {
      await api(`/api/auth/tokens/${id}`, { method: "DELETE" });
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to revoke.");
      throw err;
    }
  };

  const copy = async () => {
    if (!secret) return;
    await navigator.clipboard.writeText(secret);
    setCopied(true);
  };

  const active = initial.filter((t) => !t.revoked_at);

  return (
    <div className="space-y-4">
      {secret && (
        <Alert
          color="success"
          title="Token created"
          description={
            <span className="flex flex-wrap items-center gap-2">
              <Code className="break-all">{secret}</Code>
              <IconButton aria-label="Copy token" size="sm" onPress={copy}>
                {copied ? <Check /> : <Copy />}
              </IconButton>
            </span>
          }
          onClose={() => setSecret(null)}
        />
      )}

      <Form onSubmit={create} className="flex items-end gap-2">
        <TextField
          aria-label="Token name"
          value={name}
          onChange={setName}
          placeholder="Name"
          maxLength={100}
          startContent={<KeyRound />}
          className="min-w-0 flex-1"
          isRequired
        />
        <Button type="submit" variant="outline" isLoading={busy}>
          New token
        </Button>
      </Form>

      {active.length === 0 ? (
        <EmptyState size="sm" title="No tokens" />
      ) : (
        <TableContainer>
          <Table aria-label="API tokens" density="compact">
            <TableHeader>
              <Column isRowHeader>Name</Column>
              <Column>Kind</Column>
              <Column>Prefix</Column>
              <Column>Last used</Column>
              <Column align="end">{""}</Column>
            </TableHeader>
            <TableBody>
              {active.map((t) => (
                <Row key={t.id} id={t.id}>
                  <Cell>{t.name}</Cell>
                  <Cell>
                    <Chip size="sm" color={t.kind === "oauth" ? "primary" : "neutral"}>
                      {t.kind === "oauth" ? "Connector" : "Token"}
                    </Chip>
                  </Cell>
                  <Cell>
                    <Code>{t.prefix}…</Code>
                  </Cell>
                  <Cell>
                    {t.last_used_at ? (
                      formatDate(t.last_used_at)
                    ) : (
                      <Chip size="sm" color="neutral">
                        Never
                      </Chip>
                    )}
                  </Cell>
                  <Cell align="end">
                    <ConfirmButton
                      variant="ghost"
                      color="error"
                      size="sm"
                      title={`Revoke "${t.name}"?`}
                      confirmLabel="Revoke"
                      onConfirm={() => revoke(t.id)}
                    >
                      Revoke
                    </ConfirmButton>
                  </Cell>
                </Row>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <span>MCP</span>
        <Code>{MCP_URL}</Code>
      </div>
    </div>
  );
}
