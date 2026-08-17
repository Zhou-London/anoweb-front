<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=200&color=0:0F172A,50:6366F1,100:22D3EE&text=anoweb-front&fontSize=62&fontColor=FFFFFF&fontAlignY=36&desc=Next.js%2016%20SSR%20frontend%20for%20zhouzhouzhang.co.uk&descSize=16&descAlignY=56&animation=fadeIn&section=header" alt="anoweb-front" />

![Release](https://img.shields.io/badge/release-v1.4-22C55E?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-standalone-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Site](https://img.shields.io/badge/live-zhouzhouzhang.co.uk-6366F1?style=for-the-badge&logo=googlechrome&logoColor=white)

</div>

# anoweb-front

Next.js SSR frontend for the anoweb personal site + community forum. Pairs
with the Go/Gin backend in the `anoweb` repo.

## Release notes

### v1.4 — 2026-08-17

<div align="center">

![Paging](https://img.shields.io/badge/paging-loading%20state-6366F1?style=flat-square)
![Hook](https://img.shields.io/badge/useLinkStatus-Next%2016-06B6D4?style=flat-square)
![Projects](https://img.shields.io/badge/projects-ranked%20by%20discussion-22C55E?style=flat-square)

</div>

**Added**

- **A loading state while paging.** Turning a page only changes `?page=`, which stays inside the same route segment, so `app/loading.tsx` never fires the way it does when you move between sections — the old page just sat there until the API answered. `<PendingList>` (`src/components/list/`) now swaps the list for that same spinner while a pager link is in flight, on Forum, Projects, Blog and a project's Discussions.
- The pending signal comes from Next 16's `useLinkStatus()`: every `<Chip>` renders a `<PendingSignal />` inside its `<Link>`, which reports up to the enclosing `<PendingList>`. Chips outside a list find no context and do nothing. It's a counter rather than a flag — clicking a second chip starts its pending state before the first one's cleanup runs — and the list is hidden with CSS rather than unmounted, since the clicked link has to stay mounted to keep reporting.
- `<Spinner>` moved into `src/components/ui.tsx` so the route-level fallback and the in-place one are literally the same component.

**Changed**

- **The Projects list is ranked by its newest discussion**, and the "New" badge follows the same rule. No change on this side — the backend now stamps a project's `updated_at` whenever one of its threads is posted or edited, and sorting, the badge and `<MarkSeen>` all already read that field.

### v1.3 — 2026-08-17

<div align="center">

![Sort](https://img.shields.io/badge/lists-A–Z%20%2F%20updated-6366F1?style=flat-square)
![Paging](https://img.shields.io/badge/paging-10%20per%20page-06B6D4?style=flat-square)
![New](https://img.shields.io/badge/New%20badge-on%20edits%20too-22C55E?style=flat-square)

</div>

**Added**

- **Sorting on the Forum and Projects lists** — A–Z / Z–A and Newest / Oldest, as plain links, so the whole thing works without client JS. `<SortControls>` (`src/components/list/`) mirrors the backend's per-key default direction, and re-sorting resets to page 1: offset 30 of an A–Z list has nothing to do with offset 30 of a by-date list.
- **Pagination at 10 rows per page** on Forum, Projects, Blog and a project's Discussions. `<Pagination>` renders first/last plus a window around the current page, and collapses the gaps to an ellipsis.
- **The forum's project filter now round-trips to the backend** (`?project=`), so the pager counts the filtered set rather than the whole one. Filter chips and sort controls share the pill styling via `<Chip>`.
- `src/lib/query.ts` — `buildQuery()` / `pageParam()` / `PAGE_SIZE` for assembling and reading these URLs. A `0` is a real value here: `project=0` means "general".

**Changed**

- **"New" badges now track edits, not just new items.** The `seen_<kind>` cookie holds a unix-seconds watermark of the newest `updated_at` the visitor has opened (`getSeenAt`), and `isFresh()` lights the pill for anything changed inside a 3-day window and after that mark. A thread, project or post that gets edited lights up again — the previous id watermark could only ever notice brand-new rows. Old id-valued cookies are recognised as stale and ignored.
- Every list badges **one row at a time** — the newest record in the current view. It's resolved with its own request rather than by scanning the page, because under A–Z (or on page 2) the page's top row isn't the newest record. Forum and Projects ask for `sort=updated&order=desc&page_size=1`, and Forum's lookup carries the same `?project=` filter as the list so each filtered view badges its own newest thread; Blog reuses `/api/blog/recent`, which the header already fetches.
- Projects join Blog and Forum in carrying the watermark: `<MarkSeen kind="projects">` on the project page, a "New" pill on the newest project card, and a matching dot in the header nav.
- The forum list's timestamp column and freshness both read `updated_at`; `newestWithin()` is gone, replaced by `isFresh()`.

### v1.2 — 2026-08-17

<div align="center">

![Forum](https://img.shields.io/badge/forum-cover%20thumbnails-6366F1?style=flat-square)
![Editor](https://img.shields.io/badge/editor-multi--image%20upload-8B5CF6?style=flat-square)
![Mobile](https://img.shields.io/badge/nav-mobile%20drawer-EC4899?style=flat-square)
![Markdown](https://img.shields.io/badge/markdown-KaTeX%20%2B%20highlight-22C55E?style=flat-square)

</div>

**Added**

- **Cover thumbnails in the forum list.** `firstImageUrl()` (`src/lib/format.ts`) pulls the first markdown image out of a post body and renders it beside the row; `markdownSnippet()` replaces the ad-hoc regex stripping used for previews.
- **Image upload in the markdown editor.** `<MarkdownEditor imageUpload>` inserts `![](url)` at the cursor, now accepting **multiple files at once** (`accept="image/*,.svg"`) — all uploads finish before a single insert, since back-to-back inserts would clobber each other. Wired into the new-thread and edit-thread forms and the admin posts manager, so any signed-in fan can attach images to forum posts.
- **Mobile navigation drawer** (`src/components/site/MobileNav.tsx`).
- **Route-level loading skeletons** for blog, forum and project detail pages.
- **Home page forum ticker** plus unread markers — `<MarkSeen>` writes a `seen_<kind>` cookie and `getSeenId()` (`src/lib/seen.ts`) resolves it server-side, so `newest.id > seen` renders a `NewBadge`.

**Changed**

- Markdown rendering gained **KaTeX math** (`remark-math` + `rehype-katex`) and **syntax highlighting** (`rehype-highlight`).
- UI polish across the header, cards, forms and shared primitives in `src/components/ui.tsx`; new design tokens in `globals.css`.

<details>
<summary><b>v1.1</b> — 2026-08-04</summary>

Baseline release. See `git log ccffc0d` for the full history.

</details>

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

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=120&color=0:22D3EE,50:6366F1,100:0F172A&section=footer" alt="" />

</div>
