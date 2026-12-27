import type { Metadata } from "next";
import { Article } from "@/components/Markdown";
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

  const terms = `
# Terms of use

*Last updated: ${UPDATED}*

By using this site — in particular by creating an account or posting in the forum — you agree to these terms.

## Your content

- You keep ownership of what you post. By posting you grant us a non-exclusive licence to store and display it on this site.
- Do not post anything unlawful, hateful, harassing, deceptive, or that infringes someone else's rights. Keep discussions civil.
- We may edit or remove content, and suspend or delete accounts, at our discretion — especially where these rules are broken.

## Accounts

- You are responsible for activity under your account.
- You can delete your account at any time from the dashboard.

## No warranty

This is a personal site provided "as is", without warranties of any kind. We may change or discontinue any part of it at any time.

## Contact

Questions about these terms: ${profile?.email || "see the contact details on this site"}.
`;

  return (
    <div className="mx-auto max-w-3xl pt-4">
      <Article>{terms}</Article>
    </div>
  );
}
