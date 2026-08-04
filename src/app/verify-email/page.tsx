import type { Metadata } from "next";
import Link from "next/link";
import { LinkButton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Verify email",
  robots: { index: false },
};

const API_ORIGIN = process.env.API_INTERNAL_ORIGIN ?? "http://127.0.0.1:8080";

// The backend emails links of the form <origin>/verify-email?token=...
export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  let ok = false;
  let message = "Verification token is missing.";
  if (token) {
    try {
      const res = await fetch(
        `${API_ORIGIN}/api/auth/verify-email?token=${encodeURIComponent(token)}`,
        { cache: "no-store" },
      );
      const data = await res.json().catch(() => null);
      ok = res.ok;
      message =
        (data && (data.message || data.error)) ||
        (ok ? "Email verified." : "Verification failed.");
    } catch {
      message = "Verification service is unavailable. Try again later.";
    }
  }

  return (
    <div className="mx-auto max-w-sm pt-16 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        {ok ? "Email verified" : "Verification failed"}
      </h1>
      <p className="mt-3 text-sm text-muted">{message}</p>
      <div className="mt-8">
        {ok ? (
          <LinkButton href="/login">Sign in</LinkButton>
        ) : (
          <p className="text-sm text-muted">
            Need a new link?{" "}
            <Link href="/login" className="text-accent hover:underline">
              Sign in
            </Link>{" "}
            and request one.
          </p>
        )}
      </div>
    </div>
  );
}
