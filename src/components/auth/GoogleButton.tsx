"use client";

import { useState } from "react";
import { api } from "@/lib/api/client";
import { FormError } from "@/components/form";

// GET /api/auth/google returns {url} — the consent screen URL to navigate to.
export default function GoogleButton() {
  const [error, setError] = useState("");

  const start = async () => {
    setError("");
    try {
      const res = await api<{ url: string }>("/api/auth/google");
      window.location.href = res.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-in unavailable.");
    }
  };

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={start}
        className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-border text-sm font-medium transition-colors hover:bg-surface-2"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
          <path
            fill="#4285F4"
            d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8a10 10 0 0 1-4.4 6.6v5.5h7.1c4.2-3.8 6.6-9.5 6.6-16.1z"
          />
          <path
            fill="#34A853"
            d="M24 46c6 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7A22 22 0 0 0 24 46z"
          />
          <path
            fill="#FBBC05"
            d="M11.8 28.2a13.2 13.2 0 0 1 0-8.4v-5.7H4.5a22 22 0 0 0 0 19.8l7.3-5.7z"
          />
          <path
            fill="#EA4335"
            d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3A22 22 0 0 0 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"
          />
        </svg>
        Continue with Google
      </button>
      <FormError>{error}</FormError>
    </div>
  );
}
