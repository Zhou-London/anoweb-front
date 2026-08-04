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
- Design tokens are CSS variables in `src/app/globals.css`, exposed to Tailwind
  as `bg`/`surface`/`surface-2`/`border`/`fg`/`muted`/`accent`/`accent-soft`/
  `accent-fg`/`danger`/`success`. Shared primitives: `src/components/ui.tsx`,
  forms: `src/components/form.tsx`, markdown: `src/components/Markdown.tsx`.
- Aesthetic targets Google's visual style; keep UI copy terse.

## Deployment

Production runs as a Docker container (standalone Next output, port 3000)
behind Caddy, defined in `/home/Zhou/apps/anoweb/docker-compose.yml` on the
deploy host. Rebuild with:
`cd /home/Zhou/apps/anoweb && docker compose build frontend && docker compose up -d frontend`
(build and up as separate steps — the combined `up -d --build` fails to
recreate the container on the host's compose 2.37.1).
Portable examples for other machines: `deploy/docker-compose.example.yml`,
`deploy/Caddyfile.example`, `.env.example`.
