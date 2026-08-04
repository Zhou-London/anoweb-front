import type { Metadata } from "next";
import { tryGet } from "@/lib/api/server";
import type { Profile } from "@/lib/api/types";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What data this site collects and how it is used.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "3 August 2026";

export default async function PrivacyPage() {
  const profile = await tryGet<Profile>("/api/profile");
  const contact = profile?.email;

  return (
    <div className="prose-md mx-auto max-w-3xl pt-4">
      <h1 className="text-3xl font-semibold tracking-tight">Privacy policy</h1>
      <p className="text-sm text-muted">Last updated: {UPDATED}</p>

      <h2>What this site is</h2>
      <p>
        This is a personal website with a small community forum, operated by{" "}
        {profile?.name || "the site owner"} (&quot;we&quot;, &quot;us&quot;). This
        policy explains what personal data the site processes and why.
      </p>

      <h2>Data we collect</h2>
      <ul>
        <li>
          <strong>Account data</strong> — when you register: username, email
          address and a hashed password. If you sign in with Google, we receive
          your email address and profile picture from Google instead of a
          password.
        </li>
        <li>
          <strong>Profile content</strong> — anything you add yourself: bio,
          profile photo, forum posts, blog likes.
        </li>
        <li>
          <strong>Activity data</strong> — for signed-in members who have
          accepted the cookie notice, we record time spent on the site
          (session start/end times) to show streaks and community statistics.
          Guests are not tracked.
        </li>
        <li>
          <strong>Technical logs</strong> — the web server keeps short-lived
          rotating logs (including IP addresses) for security and debugging.
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>
        The site sets one cookie: <code>session_token</code>, a strictly
        necessary authentication cookie that keeps you signed in for up to 7
        days. There are no advertising or third-party analytics cookies.
      </p>

      <h2>How data is used</h2>
      <p>
        Data is used only to run the site: authentication, showing your profile
        and posts, email verification, and aggregate statistics (member counts,
        hours spent). We do not sell data or share it with third parties,
        except Google when you choose Google sign-in, and our hosting
        infrastructure.
      </p>

      <h2>Retention and your rights</h2>
      <ul>
        <li>Account data is kept until you delete your account.</li>
        <li>
          You can edit your profile at any time from the dashboard, and delete
          your account there too — deletion removes your account, sessions,
          activity records and likes.
        </li>
        <li>
          You may request access to, correction of, or erasure of your data at
          any time{contact ? ` by emailing ${contact}` : " via the contact details on this site"}.
        </li>
      </ul>

      <h2>Changes</h2>
      <p>
        If this policy changes materially, the date above will be updated and a
        site announcement will be posted.
      </p>
    </div>
  );
}
