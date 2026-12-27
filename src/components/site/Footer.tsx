import { Link } from "@nowquant/nqui";
import { tryGet } from "@/lib/api/server";
import type { Profile } from "@/lib/api/types";

export default async function Footer() {
  const profile = await tryGet<Profile>("/api/profile");
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted">
        <p>
          © {year} {profile?.name || "Zhou"}
        </p>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-4">
          <Link href="/announcements" variant="muted">
            Announcements
          </Link>
          <Link href="/privacy" variant="muted">
            Privacy
          </Link>
          <Link href="/terms" variant="muted">
            Terms
          </Link>
          {profile?.github && (
            <Link href={profile.github} target="_blank" rel="noreferrer" variant="muted">
              GitHub
            </Link>
          )}
          {profile?.linkedin && (
            <Link href={profile.linkedin} target="_blank" rel="noreferrer" variant="muted">
              LinkedIn
            </Link>
          )}
          {profile?.email && (
            <Link href={`mailto:${profile.email}`} variant="muted">
              Email
            </Link>
          )}
        </nav>
      </div>
    </footer>
  );
}
