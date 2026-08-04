"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui";
import { CONSENT_EVENT, CONSENT_KEY } from "@/components/site/CookieNotice";
import type { GuestPopupConfig } from "@/lib/api/types";

const DISMISS_KEY = "guest_popup_dismissed";

// Invites guests to register. Rendered only when the layout has no session,
// and only after the cookie notice is out of the way.
export default function GuestPopup() {
  const [config, setConfig] = useState<GuestPopupConfig | null>(null);

  useEffect(() => {
    if (localStorage.getItem(DISMISS_KEY)) return;
    const load = () =>
      fetch("/api/guest-popup/active")
        .then((r) => (r.ok ? r.json() : null))
        .then(setConfig)
        .catch(() => {});
    if (localStorage.getItem(CONSENT_KEY)) {
      load();
      return;
    }
    const onConsent = () => load();
    window.addEventListener(CONSENT_EVENT, onConsent, { once: true });
    return () => window.removeEventListener(CONSENT_EVENT, onConsent);
  }, []);

  if (!config) return null;

  let benefits: string[] = [];
  try {
    // `benefits` arrives as a JSON-encoded string array.
    const parsed = JSON.parse(config.benefits);
    if (Array.isArray(parsed)) benefits = parsed.filter((b) => typeof b === "string");
  } catch {
    benefits = [];
  }

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, "1");
    setConfig(null);
  };

  return (
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-sm rounded-2xl border border-border bg-bg p-5 shadow-lg">
      <h3 className="font-semibold">{config.title}</h3>
      {benefits.length > 0 && (
        <ul className="mt-2 space-y-1 text-sm text-muted">
          {benefits.map((b) => (
            <li key={b} className="flex gap-2">
              <span className="text-accent">•</span>
              {b}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex items-center gap-2">
        <Link href="/register" className={buttonStyles.primary} onClick={dismiss}>
          Join
        </Link>
        <button type="button" className={buttonStyles.ghost} onClick={dismiss}>
          Not now
        </button>
      </div>
    </div>
  );
}
