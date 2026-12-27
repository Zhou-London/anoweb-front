"use client";

import { useState } from "react";
import { Button, toast } from "@nowquant/nqui";
import { api } from "@/lib/api/client";

export interface AuthorizeParams {
  client_id: string;
  redirect_uri: string;
  state: string;
  code_challenge: string;
  code_challenge_method: string;
  scope: string;
  resource: string;
}

/** Approve / deny buttons; the backend validates and answers with the URL to
 * send the browser back to. */
export default function ConsentForm({ params }: { params: AuthorizeParams }) {
  const [busy, setBusy] = useState<"approve" | "deny" | null>(null);

  const decide = async (approve: boolean) => {
    setBusy(approve ? "approve" : "deny");
    try {
      const res = await api<{ redirect: string }>("/api/oauth/authorize", {
        method: "POST",
        body: { ...params, approve },
      });
      window.location.href = res.redirect;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authorization failed.");
      setBusy(null);
    }
  };

  return (
    <div className="flex gap-2">
      <Button color="primary" fullWidth isLoading={busy === "approve"} isDisabled={busy === "deny"} onPress={() => decide(true)}>
        Allow
      </Button>
      <Button variant="outline" fullWidth isLoading={busy === "deny"} isDisabled={busy === "approve"} onPress={() => decide(false)}>
        Deny
      </Button>
    </div>
  );
}
