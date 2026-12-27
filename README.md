<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=200&color=0:0F172A,50:6366F1,100:22D3EE&text=anoweb-front&fontSize=62&fontColor=FFFFFF&fontAlignY=36&desc=Next.js%2016%20SSR%20frontend%20for%20zhouzhouzhang.co.uk&descSize=16&descAlignY=56&animation=fadeIn&section=header" alt="anoweb-front" />

![Release](https://img.shields.io/badge/release-v2.0-22C55E?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-16.2-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![NQUI](https://img.shields.io/badge/UI-%40nowquant%2Fnqui-6366F1?style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker-standalone-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Site](https://img.shields.io/badge/live-zhouzhouzhang.co.uk-6366F1?style=for-the-badge&logo=googlechrome&logoColor=white)

</div>

# anoweb-front

Next.js SSR frontend for the anoweb personal site + community forum. Pairs
with the Go/Gin backend in the `anoweb` repo.

## Release notes

### v2.0 — 2026-11-01

<div align="center">

![UI](https://img.shields.io/badge/UI-%40nowquant%2Fnqui%200.4-6366F1?style=flat-square)
![Theme](https://img.shields.io/badge/theme-light%20%2F%20dark%20toggle-06B6D4?style=flat-square)
![Nav](https://img.shields.io/badge/mobile-bottom%20nav-EC4899?style=flat-square)
![Editor](https://img.shields.io/badge/comments-Composer-22C55E?style=flat-square)

</div>

- **Rebuilt on `@nowquant/nqui`.** The hand-written primitives (`ui.tsx`, `form.tsx`, `.prose-md`, chips, pager, mobile drawer) are gone; every control is a library component — `Navbar`, `BottomNav`, `Card`/`CardRow`, `Chip`, `Avatar`, `KpiCard`/`Stat`, `Accordion`, `Tabs`, `Pagination`, `Breadcrumbs`, `TextField`/`TextArea`/`Select`/`DatePicker`/`NumberField`/`Checkbox`, `UploadButton`, `Modal`/`Dialog`, `Alert`, `EmptyState`, `Skeleton`, `Table`, `Sidebar`. Tokens come from `@nowquant/nqui/theme.css` with the primary set to the site's blue.
- **Dark mode** is now a toggle in the navbar (`useTheme`), applied before first paint, and follows the OS until chosen.
- **Phone navigation** is a `BottomNav`; the navbar keeps the section links from `md` up.
- **Bodies render through `MarkdownViewer`** (heading anchors, language tags, copy buttons) with KaTeX and highlight.js plugged in; cards and comments use the compact `Markdown`.
- **Comments use `Composer`** (Markdown in and out, Enter to send). Long-form posts keep a text-area editor with Write/Preview tabs and image upload, since the composer has no image node.
- **Forum filters and sorting are link tabs**, the pager is the library `Pagination` driving client navigation, and the list shows a spinner while a query change is in flight.
- **Feedback is toasts**; deletes confirm in a dialog; the cookie notice and the guest invite are persistent toasts.
- **Admin** is a console: `Sidebar` (a drawer on phones) + breadcrumb, `KpiCard` overview with `Table`s, and one `ManagerForm`/`ManagerList` pair per content type.

### v1.5 — 2026-09-01

<div align="center">

![Formats](https://img.shields.io/badge/editor-markdown%20only-6366F1?style=flat-square)
![Import](https://img.shields.io/badge/upload-.md%20%2F%20.html%20(admin)-06B6D4?style=flat-square)
![Raw](https://img.shields.io/badge/html-rendered%20as--is-F59E0B?style=flat-square)

</div>

- **Upload file.** An Upload file button (`<FileImportButton>`, next to each form's submit) loads a `.md` file as editor text; for admins it also accepts a `.html` file (max 1MB) whose raw text becomes the body — shown as an attachment card (`<HtmlDocCard>`) in place of the editor, since HTML is never hand-written or previewed. Wired into the thread forms and the Posts/Blogs managers; announcements untouched.
- **Format-aware rendering.** `<Content>` renders markdown through `react-markdown`, and an html body by injecting it as-is — the backend only accepts the format from admins, so the page trusts what it reads. Forum snippets and meta descriptions strip tags (and style/script blocks) from HTML bodies; thumbnails read the first `<img>`.
- `Post`/`Blog` carry an optional `format` field (`"markdown" | "html"`), sent with every create/edit.
- Markdown limits: posts 30,000 chars, blogs 60,000 (matching the backend, which now counts characters rather than bytes).

### v1.4 — 2026-08-17

<div align="center">

![Paging](https://img.shields.io/badge/paging-loading%20state-6366F1?style=flat-square)
![Hook](https://img.shields.io/badge/useLinkStatus-Next%2016-06B6D4?style=flat-square)
![Projects](https://img.shields.io/badge/projects-ranked%20by%20discussion-22C55E?style=flat-square)

</div>

- **Loading state while paging.** Changing `?page=` stays inside the same route segment, so `app/loading.tsx` never fired. `<PendingList>` (`src/components/list/`) now swaps the list for the shared `<Spinner>` while a pager link is in flight — on Forum, Projects, Blog and a project's Discussions — driven by Next 16's `useLinkStatus()` reported from each `<Chip>`.
- **Projects rank by their newest discussion**, and the "New" badge follows: the backend now stamps a project's `updated_at` on every thread post or edit, which sorting, the badge and `<MarkSeen>` already read.

### v1.3 — 2026-08-17

<div align="center">

![Sort](https://img.shields.io/badge/lists-A–Z%20%2F%20updated-6366F1?style=flat-square)
![Paging](https://img.shields.io/badge/paging-10%20per%20page-06B6D4?style=flat-square)
![New](https://img.shields.io/badge/New%20badge-on%20edits%20too-22C55E?style=flat-square)

</div>

- **Sorting and paging.** A–Z / Newest controls on Forum and Projects; Forum, Projects, Blog and a project's Discussions paged at 10 rows. `<SortControls>`, `<Pagination>` and `<Chip>` are plain links, so everything works without client JS, and the forum's project filter round-trips to the backend as `?project=` so the pager counts the filtered set. URL helpers live in `src/lib/query.ts`.
- **"New" badges track edits.** The `seen_<kind>` cookie holds a unix-seconds `updated_at` watermark and `isFresh()` lights anything changed within 3 days after that mark; an edited thread, project or post lights up again. Old id-valued cookies are ignored.
- **One badge per list** — the newest record in the current view, resolved by its own `sort=updated&order=desc&page_size=1` lookup (Blog reuses `/api/blog/recent`), so an A–Z or page-2 view never badges the wrong row. Projects join Blog and Forum with `<MarkSeen kind="projects">` and a header dot.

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
- [`@nowquant/nqui`](https://github.com/Zhou-London/nqui) components (React Aria), with its `markdown` and `editor` entries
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
port 3000). Deploy behind Caddy together with the backend — first start:

```sh
docker compose up -d --build
```

Redeploy the frontend after a change (the other services keep running):

```sh
docker compose build frontend && docker compose up -d --no-deps frontend
```

Build and recreate are separate steps on purpose: on Compose 2.37 the combined
`up -d --build frontend` builds the image but leaves the running container on
the old one.

See `deploy/docker-compose.example.yml` and `deploy/Caddyfile.example` for a
complete example stack (Caddy → frontend/backend → MySQL). Caddy routes
`/api*` to the backend and `/image/*` from disk; everything else goes to the
Next.js server.

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&height=120&color=0:22D3EE,50:6366F1,100:0F172A&section=footer" alt="" />

</div>
