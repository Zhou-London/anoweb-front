import type { Metadata } from "next";
import { tryGet } from "@/lib/api/server";
import type { Profile } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "Rules for using this site and its forum.",
  alternates: { canonical: "/terms" },
};

const UPDATED = "3 August 2026";

export default async function TermsPage() {
  const profile = await tryGet<Profile>("/api/profile");

  return (
    <div className="prose-md mx-auto max-w-3xl pt-4">
      <h1 className="text-3xl font-semibold tracking-tight">Terms of use</h1>
      <p className="text-sm text-muted">Last updated: {UPDATED}</p>

      <p>
        By using this site — in particular by creating an account or posting in
        the forum — you agree to these terms.
      </p>

      <h2>Your content</h2>
      <ul>
        <li>
          You keep ownership of what you post. By posting you grant us a
          non-exclusive licence to store and display it on this site.
        </li>
        <li>
          Do not post anything unlawful, hateful, harassing, deceptive, or that
          infringes someone else&apos;s rights. Keep discussions civil.
        </li>
        <li>
          We may edit or remove content, and suspend or delete accounts, at our
          discretion — especially where these rules are broken.
        </li>
      </ul>

      <h2>Accounts</h2>
      <ul>
        <li>You are responsible for activity under your account.</li>
        <li>You can delete your account at any time from the dashboard.</li>
      </ul>

      <h2>No warranty</h2>
      <p>
        This is a personal site provided &quot;as is&quot;, without warranties of
        any kind. We may change or discontinue any part of it at any time.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms:{" "}
        {profile?.email || "see the contact details on this site"}.
      </p>
    </div>
  );
}
