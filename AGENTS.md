<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Project notes

Frontend of `zhouzhouzhang.co.uk` — a personal site + community forum. The Go/Gin
backend is a separate repo at `/home/Zhou/projects/anoweb`; this app talks to it
exclusively through `/api/*`.

## Architecture

- Server components fetch the backend via `src/lib/api/server.ts`
  (`serverGet`/`tryGet` forward the incoming `session_token` cookie;
  `getCurrentUser()` wraps `GET /api/auth/me`). Client mutations use
  `src/lib/api/client.ts` (`api()`, `uploadImage()`), which hit the same origin —
  Caddy proxies `/api*` in production, `next.config.ts` rewrites in dev.
- All DTO types live in `src/lib/api/types.ts` and mirror the backend's Go
  structs' json tags. The backend has several response envelope styles — check
  the handler before assuming a shape (e.g. `{"experience": [...]}` vs bare
  arrays vs `{"announcements": [...]}`).
- **List endpoints answer in two shapes.** `/api/post`, `/api/post/project/:id`,
  `/api/project` and `/api/blog` return a bare array of everything when the
  request has no `?page=`, and a `Paged<T>` envelope
  (`{items, total, page, page_size, total_pages}`) when it does. Sorting
  (`?sort=name|updated&order=asc|desc`) and the forum's `?project=` filter are
  server-side — never re-sort or re-filter a page in the client, or the pager
  will count rows the page doesn't show. Build the query with
  `buildQuery()`/`pageParam()`/`PAGE_SIZE` from `src/lib/query.ts`, and page a
  list with `<Pagination>` / `<SortControls>` in `src/components/list/`.
- **"New" badges** compare an item's `updated_at` against a per-section
  watermark: `getSeenAt(kind)` (`src/lib/seen.ts`, unix seconds from the
  `seen_<kind>` cookie) versus `isFresh()` (`src/lib/format.ts`, 3-day window).
  `<MarkSeen kind at>` writes the watermark from a detail page. Keying on
  `updated_at` rather than the id watermark it replaced is what makes an
  *edited* thread or project light up again.
  Every list badges **at most one row** — the newest record in the current
  view. Resolve it with its own request, never by scanning the rendered page:
  under A-Z, or on page 2, the page's own top row is not the newest record.
  Forum and Projects use `sort=updated&order=desc&page_size=1`, and Forum's
  lookup carries the same `?project=` filter as the list so each filtered view
  badges its own newest thread. Blog reuses `/api/blog/recent` (already ordered
  by `updated_at`, and the header's source too, so both share one request).
- Design tokens are CSS variables in `src/app/globals.css`, exposed to Tailwind
  as `bg`/`surface`/`surface-2`/`border`/`fg`/`muted`/`accent`/`accent-soft`/
  `accent-fg`/`danger`/`success`. Shared primitives: `src/components/ui.tsx`,
  forms: `src/components/form.tsx`, markdown: `src/components/Markdown.tsx`.
- Aesthetic targets Google's visual style; keep UI copy terse.

## Deployment

Production runs as a Docker container (standalone Next output, port 3000)
behind Caddy, defined in `/home/Zhou/apps/anoweb/docker-compose.yml` on the
deploy host. Rebuild with:
`cd /home/Zhou/apps/anoweb && docker compose build frontend && docker compose up -d --force-recreate frontend`
(build and up as separate steps, and `--force-recreate` is required — on the
host's compose 2.37.1 neither `up -d --build` nor a plain `up -d` after a build
replaces the running container, so it silently keeps serving the old image.
Confirm with `docker inspect --format '{{.Image}}' anoweb-front` against
`docker inspect --format '{{.Id}}' anoweb-front:latest`).
Portable examples for other machines: `deploy/docker-compose.example.yml`,
`deploy/Caddyfile.example`, `.env.example`.
