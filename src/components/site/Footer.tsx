import Link from "next/link";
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
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/privacy" className="hover:text-fg">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-fg">
            Terms
          </Link>
          {profile?.github && (
            <a
              href={profile.github}
              target="_blank"
              rel="noreferrer"
              className="hover:text-fg"
            >
              GitHub
            </a>
          )}
          {profile?.linkedin && (
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="hover:text-fg"
            >
              LinkedIn
            </a>
          )}
          {profile?.email && (
            <a href={`mailto:${profile.email}`} className="hover:text-fg">
              Email
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
