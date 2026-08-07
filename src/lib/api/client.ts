"use client";

// Browser-side calls go through the same origin (/api is proxied to the
// backend by Caddy in production and by Next rewrites in development).

/** The backend uses several error envelopes ({"error": ...}, {"message": ...},
 * {"XxxHandler() error": ...}); grab the first string value we can find. */
function extractError(body: unknown, fallback: string): string {
  if (body && typeof body === "object") {
    for (const v of Object.values(body)) {
      if (typeof v === "string" && v) return v;
    }
  }
  return fallback;
}

export async function api<T = unknown>(
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(path, {
    method: init.method ?? "GET",
    headers: init.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    throw new Error(
      typeof data === "string" && data
        ? data
        : extractError(data, `Request failed (${res.status})`),
    );
  }
  return data as T;
}

/** The backend embeds the upload's filename verbatim in the returned URL, so
 * spaces/CJK/punctuation would end up in markdown image links and break them. */
function safeFilename(name: string): string {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot).toLowerCase().replace(/[^a-z0-9.]/g, "") : "";
  const base =
    (dot > 0 ? name.slice(0, dot) : name)
      .replace(/[^A-Za-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "image";
  return base + ext;
}

/** POST /api/static/upload-image — multipart field "file"; responds with a plain-text URL. */
export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file, safeFilename(file.name));
  const res = await fetch("/api/static/upload-image", { method: "POST", body: form });
  const text = await res.text();
  if (!res.ok) throw new Error(text || `Upload failed (${res.status})`);
  return text;
}
