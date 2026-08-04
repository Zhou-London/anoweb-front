# anoweb-front

Next.js SSR frontend for the anoweb personal site + community forum. Pairs
with the Go/Gin backend in the `anoweb` repo.

## Stack

- Next.js 16 (App Router, React Server Components, standalone output)
- React 19, TypeScript, Tailwind CSS v4
- No client-side data library — server components fetch the backend directly
  and forward the `session_token` cookie for auth-aware SSR

## Site map

| Route | Description |
| --- | --- |
| `/` | Home — owner photo + profile, résumé, interactive skills, projects, recent blogs |
| `/blog`, `/blog/[id]` | Blog with views + likes |
| `/forum`, `/forum/[id]`, `/forum/new` | Community discussions, grouped by project |
| `/projects`, `/projects/[id]` | Portfolio projects with their discussions |
| `/members` | Community members + site statistics |
| `/announcements` | Site announcements |
| `/login`, `/register`, `/verify-email` | Auth (password + Google OAuth) |
| `/dashboard` | Profile settings, streak, mystery codes |
| `/admin` | Admin CRUD for all content (requires `is_admin`) |

SEO: per-page metadata, Open Graph, JSON-LD (Person/BlogPosting),
`/sitemap.xml`, `/robots.txt` — all rendered server-side.

## Development

```sh
npm install
cp .env.example .env.local   # point API_INTERNAL_ORIGIN at a running backend
npm run dev
```

`next dev` rewrites `/api/*` and `/image/*` to `API_INTERNAL_ORIGIN`, so the
app works against a locally running backend without CORS.

## Environment

| Variable | Purpose | Default |
| --- | --- | --- |
| `API_INTERNAL_ORIGIN` | Backend origin for SSR fetches and dev rewrites | `http://127.0.0.1:8080` |
| `NEXT_PUBLIC_SITE_URL` | Canonical public URL (metadata, sitemap) | `https://zhouzhouzhang.co.uk` |

## Deployment (Docker)

The `Dockerfile` builds a standalone production image (`node server.js`,
port 3000). Deploy behind Caddy together with the backend:

```sh
docker compose up -d --build frontend
```

See `deploy/docker-compose.example.yml` and `deploy/Caddyfile.example` for a
complete example stack (Caddy → frontend/backend → MySQL). Caddy routes
`/api*` to the backend and `/image/*` from disk; everything else goes to the
Next.js server.
