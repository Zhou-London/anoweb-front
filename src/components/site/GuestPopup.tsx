"use client";

import { useEffect } from "react";
import { toast } from "@nowquant/nqui";
import { useNavigate } from "@/components/Providers";
import { CONSENT_EVENT, CONSENT_KEY } from "@/components/site/CookieNotice";
import type { GuestPopupConfig } from "@/lib/api/types";

const DISMISS_KEY = "guest_popup_dismissed";

function parseBenefits(raw: string): string[] {
  try {
    // `benefits` arrives as a JSON-encoded string array.
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((b) => typeof b === "string") : [];
  } catch {
    return [];
  }
}

// Invites guests to register. Rendered only when the layout has no session,
// and only after the cookie notice is out of the way.
export default function GuestPopup() {
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem(DISMISS_KEY)) return;
    let key = "";
    let cancelled = false;
    // Only a close by the visitor (X or Join) dismisses for good; the cleanup
    // below closes the toast too and must not count.
    let armed = false;

    const dismiss = () => localStorage.setItem(DISMISS_KEY, "1");
    const show = (config: GuestPopupConfig) => {
      const benefits = parseBenefits(config.benefits);
      key = toast.info(
        config.title,
        benefits.length > 0 ? (
          <ul className="list-disc pl-4">
            {benefits.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        ) : undefined,
        {
          onClose: () => {
            if (armed) dismiss();
          },
          action: {
            label: "Join",
            onPress: () => {
              dismiss();
              toast.close(key);
              navigate("/register");
            },
          },
        },
      );
      armed = true;
    };
    const load = () =>
      fetch("/api/guest-popup/active")
        .then((r) => (r.ok ? r.json() : null))
        .then((config: GuestPopupConfig | null) => {
          if (config && !cancelled) show(config);
        })
        .catch(() => {});

    if (localStorage.getItem(CONSENT_KEY)) {
      load();
    } else {
      window.addEventListener(CONSENT_EVENT, load, { once: true });
    }
    return () => {
      cancelled = true;
      armed = false;
      window.removeEventListener(CONSENT_EVENT, load);
      if (key) toast.close(key);
    };
  }, [navigate]);

  return null;
}
