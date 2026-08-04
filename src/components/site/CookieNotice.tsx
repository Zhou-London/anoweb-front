"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { buttonStyles } from "@/components/ui";

export const CONSENT_KEY = "cookie_consent";
export const CONSENT_EVENT = "cookie-consent-granted";

// One-time notice. Only strictly necessary cookies are set; member activity
// tracking (streaks/hours) starts only after this is acknowledged.
export default function CookieNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!localStorage.getItem(CONSENT_KEY)) setVisible(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  if (!visible) return null;

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, "1");
    window.dispatchEvent(new Event(CONSENT_EVENT));
    setVisible(false);
  };

  return (
    <div
      role="region"
      aria-label="Cookie notice"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-2xl border border-border bg-bg p-4 text-sm shadow-lg"
    >
      <p className="min-w-0 flex-1 text-muted">
        This site uses one essential sign-in cookie. For members, time on site
        is recorded for streaks and stats.{" "}
        <Link href="/privacy" className="text-accent hover:underline">
          Privacy policy
        </Link>
      </p>
      <button type="button" onClick={accept} className={buttonStyles.primary}>
        OK
      </button>
    </div>
  );
}
