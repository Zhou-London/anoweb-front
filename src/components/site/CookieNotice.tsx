"use client";

import { useEffect } from "react";
import { Link, toast } from "@nowquant/nqui";

export const CONSENT_KEY = "cookie_consent";
export const CONSENT_EVENT = "cookie-consent-granted";

// One-time notice, shown as a persistent toast. Only strictly necessary
// cookies are set; member activity tracking (streaks/hours) starts only after
// this is acknowledged.
export default function CookieNotice() {
  useEffect(() => {
    if (localStorage.getItem(CONSENT_KEY)) return;

    let key = "";
    const accept = () => {
      localStorage.setItem(CONSENT_KEY, "1");
      window.dispatchEvent(new Event(CONSENT_EVENT));
      toast.close(key);
    };
    key = toast.neutral(
      "Cookies",
      <>
        One essential sign-in cookie. For members, time on site is recorded for
        streaks and stats.{" "}
        <Link href="/privacy" variant="primary">
          Privacy policy
        </Link>
      </>,
      { action: { label: "OK", onPress: accept } },
    );
    return () => toast.close(key);
  }, []);

  return null;
}
