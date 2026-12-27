import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BookOpen, ImagePlus, Megaphone, MessagesSquare } from "lucide-react";
import { Alert, Avatar, Card, CardBody, CardRow, CardStack } from "@nowquant/nqui";
import { getCurrentUser, tryGet } from "@/lib/api/server";
import type { OAuthClient } from "@/lib/api/types";
import ConsentForm, { type AuthorizeParams } from "@/components/oauth/ConsentForm";

export const metadata: Metadata = {
  title: "Connect",
  robots: { index: false },
};

type Query = Record<string, string | string[] | undefined>;

const one = (q: Query, key: string) => {
  const v = q[key];
  return (Array.isArray(v) ? v[0] : v) ?? "";
};

/** OAuth authorization endpoint: an MCP client (claude.ai, Claude Code) sends
 * the owner here; the decision goes to the backend, which issues the code. */
export default async function AuthorizePage({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const params: AuthorizeParams = {
    client_id: one(q, "client_id"),
    redirect_uri: one(q, "redirect_uri"),
    state: one(q, "state"),
    code_challenge: one(q, "code_challenge"),
    code_challenge_method: one(q, "code_challenge_method") || "S256",
    scope: one(q, "scope"),
    resource: one(q, "resource"),
  };

  const me = await getCurrentUser();
  if (!me) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(q)) {
      const s = Array.isArray(v) ? v[0] : v;
      if (s) qs.set(k, s);
    }
    redirect(`/login?next=${encodeURIComponent(`/oauth/authorize?${qs.toString()}`)}`);
  }

  const problem =
    !params.client_id || !params.redirect_uri
      ? "The request is missing client_id or redirect_uri."
      : one(q, "response_type") && one(q, "response_type") !== "code"
        ? "Only response_type=code is supported."
        : params.code_challenge_method !== "S256" || !params.code_challenge
          ? "PKCE with S256 is required."
          : null;

  const client = problem ? null : await tryGet<OAuthClient>(`/api/oauth/client/${params.client_id}`);

  return (
    <div className="mx-auto max-w-sm space-y-6 pt-8">
      <div className="flex items-center gap-4">
        <Avatar src={me.profile_photo || undefined} name={me.username} size="lg" />
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">Connect</h1>
          <p className="truncate text-sm text-muted">{me.username}</p>
        </div>
      </div>

      {problem ? (
        <Alert color="error" title="Invalid request" description={problem} />
      ) : !client ? (
        <Alert color="error" title="Unknown client" description="Register the client again and retry." />
      ) : !me.is_admin ? (
        <Alert color="warning" title="Admin only" description="Connectors are limited to the site owner." />
      ) : (
        <Card>
          <CardBody className="space-y-4">
            <p className="text-base font-medium">{client.client_name}</p>
            <CardStack gap="sm">
              <CardRow size="sm" icon={<BookOpen />} iconColor="primary" title="Blog" description="Read, write, edit" />
              <CardRow size="sm" icon={<MessagesSquare />} iconColor="primary" title="Forum" description="Read, write, edit" />
              <CardRow size="sm" icon={<Megaphone />} iconColor="primary" title="Announcements" description="Read, write, edit" />
              <CardRow size="sm" icon={<ImagePlus />} iconColor="primary" title="Images" description="Upload" />
            </CardStack>
            <ConsentForm params={params} />
          </CardBody>
        </Card>
      )}
    </div>
  );
}
