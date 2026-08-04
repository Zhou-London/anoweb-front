import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Fan } from "./types";

// Server components reach the backend directly over the compose network
// (Caddy is not in the path for SSR fetches).
const API_ORIGIN = process.env.API_INTERNAL_ORIGIN ?? "http://127.0.0.1:8080";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function cookieHeader(): Promise<string> {
  const store = await cookies();
  return store
    .getAll()
    .map((c) => `${c.name}=${c.value}`)
    .join("; ");
}

/** Server-side GET; forwards the incoming request's cookies for auth-aware
 * responses. Wrapped in React cache() so repeated calls for the same path
 * within one render (layout + header + page) hit the backend once. */
export const serverGet = cache(async <T,>(path: string): Promise<T> => {
  const res = await fetch(`${API_ORIGIN}${path}`, {
    headers: { cookie: await cookieHeader() },
    cache: "no-store",
  });
  if (!res.ok) throw new ApiError(res.status, `GET ${path} → ${res.status}`);
  return res.json();
});

/** Like serverGet but resolves to null on any failure — for optional page sections. */
export async function tryGet<T>(path: string): Promise<T | null> {
  try {
    return await serverGet<T>(path);
  } catch {
    return null;
  }
}

/** Cookie-less GET for contexts without request cookies (sitemap, metadata routes). */
export async function publicGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_ORIGIN}${path}`, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/** The logged-in fan, or null. GET /api/auth/me returns the flat fan object. */
export async function getCurrentUser(): Promise<Fan | null> {
  return tryGet<Fan>("/api/auth/me");
}

/** Guard for admin pages. Layouts and pages render in parallel, so the
 * layout's redirect alone doesn't stop a page from streaming its UI —
 * every admin page must call this first. */
export async function requireAdmin(): Promise<Fan> {
  const me = await getCurrentUser();
  if (!me?.is_admin) redirect("/");
  return me;
}
