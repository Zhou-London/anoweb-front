"use client";

import { useEffect } from "react";
import { CONSENT_EVENT, CONSENT_KEY } from "@/components/site/CookieNotice";

// Time-on-site heartbeat. Only runs after the cookie notice has been
// acknowledged; the backend additionally ignores guests.
export default function TrackingBeacon() {
  useEffect(() => {
    let cleanup: (() => void) | undefined;

    const start = () => {
      let sessionId = sessionStorage.getItem("tracking_session_id");
      if (!sessionId) {
        sessionId = crypto.randomUUID();
        sessionStorage.setItem("tracking_session_id", sessionId);
      }
      const body = JSON.stringify({ session_id: sessionId });
      const post = (path: string) =>
        fetch(path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
        }).catch(() => {});

      post("/api/tracking/start");
      const heartbeat = setInterval(() => post("/api/tracking/update"), 60_000);
      const end = () => {
        navigator.sendBeacon?.(
          "/api/tracking/end",
          new Blob([body], { type: "application/json" }),
        );
      };
      window.addEventListener("pagehide", end);
      cleanup = () => {
        clearInterval(heartbeat);
        window.removeEventListener("pagehide", end);
      };
    };

    if (localStorage.getItem(CONSENT_KEY)) {
      start();
    } else {
      const onConsent = () => start();
      window.addEventListener(CONSENT_EVENT, onConsent, { once: true });
      cleanup = () => window.removeEventListener(CONSENT_EVENT, onConsent);
    }

    return () => cleanup?.();
  }, []);

  return null;
}
