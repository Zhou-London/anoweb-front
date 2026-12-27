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
  A **project's** `updated_at` is its last *activity*, not its last edit: the
  backend stamps it whenever one of its discussions is posted or edited, so
  `sort=updated` and the badge follow the forum. Nothing to do on this side —
  just don't reintroduce a client-side "newest project" computed from anything
  else.
- **CV downloads** are counted by the backend: the hero's `<ResumeButton>`
  (`src/components/home/ResumeButton.tsx`) renders the count from
  `GET /api/resume/downloads` and `POST`s `/api/resume/download` on click while
  the browser follows the Drive link as usual. The owner's own downloads come
  back uncounted (same rule as blog views), so the number won't move when you
  test it signed in as admin.
- **UI library: `@nowquant/nqui`** (the owner's own component library, built on
  React Aria + Tailwind v4). Every control, card, chip, field, dialog, toast and
  navigation element comes from it; do not hand-roll a primitive the library
  has. `src/app/globals.css` imports `tailwindcss` and `@nowquant/nqui/theme.css`
  and overrides only the palette inputs (`--nq-color-primary` = Google blue,
  `--nq-font-*` = Geist from next/font). Use its token utilities
  (`bg-surface`, `text-muted`, `text-subtle`, `border-border`,
  `text-primary-text`, `bg-primary-soft`, …), its 7-step type scale
  (`text-xs sm base xl 2xl 3xl 5xl` — other sizes emit no CSS), its spacing
  steps (`1 2 4 6 8 12 16`) and breakpoints (`xs sm md lg xl`; no `2xl:`).
  Dark mode is the `.dark` class: `<ThemeScript>` applies the stored scheme
  before paint and the navbar's toggle calls `useTheme()`.
- The library's dist is `"use client"`, so its components can be used directly
  in server components as long as every prop is serializable. Anything that
  needs a callback (the pager, forms, confirm dialogs) lives in a client
  component. `buttonStyles()` is a client *function*: only call it from client
  modules (`src/components/ui.tsx` is one for that reason).
- `src/components/Providers.tsx` mounts `NquiProvider` with `navigate` wired to
  `router.push` inside a transition. Every NQUI `Link`/`Card href`/`Tab href`
  navigates client-side through it, `useNavigate()` is the imperative form, and
  `useNavigationPending()` drives `<PendingList>`'s spinner while a filter,
  sort or page change is in flight.
- Sub-entries in use: `@nowquant/nqui/markdown` (`MarkdownViewer` for bodies,
  `Markdown` for cards/comments — wrapped in `src/components/Markdown.tsx` with
  remark-math, rehype-katex and rehype-highlight; hljs classes map to the
  `--nq-syntax-*` tokens in globals.css) and `@nowquant/nqui/editor`
  (`Composer`, the comment box only — its Tiptap StarterKit has no image node,
  so long-form bodies keep the `TextArea`-based `<MarkdownEditor>` with
  Write/Preview tabs and an `UploadButton`).
- Feedback is toasts (`toast.success/error`), destructive actions go through
  `<ConfirmButton>`/`<ConfirmDialog>` (`src/components/ConfirmDialog.tsx`), and
  UI copy stays terse: layout explains usage, no helper sentences.
- Admin pages render inside `<AdminShell>` (`Sidebar` + `SidebarTrigger` +
  breadcrumb; the sidebar is a drawer below `md`), so they return the manager
  only — the breadcrumb is the page title. Managers share `<ManagerForm>` and
  `<ManagerList>`.

## Deployment

Production runs as a Docker container (standalone Next output, port 3000)
behind Caddy, defined in `/home/Zhou/apps/anoweb/docker-compose.yml` on the
deploy host. The image is built from **this working tree** (`build.context`
points here), so whatever is checked out — committed or not — is what ships.

Roll out the frontend only (backend, MySQL and Caddy keep running):

```sh
cd /home/Zhou/apps/anoweb
docker compose build frontend            # runs `next build` inside the image
docker compose up -d --no-deps frontend  # recreate anoweb-front from it
```

Two steps on purpose: on Compose 2.37.1 the combined
`up -d --build frontend` builds the image but does **not** recreate the running
container, so the old code keeps serving. Then verify:

```sh
docker inspect anoweb-front --format '{{.Image}}'  # same sha as "writing image" in the build log
docker logs anoweb-front --tail 5                   # "✓ Ready"
curl -s https://zhouzhouzhang.co.uk/ | grep -c '<text from the change>'
```

Portable examples for other machines: `deploy/docker-compose.example.yml`,
`deploy/Caddyfile.example`, `.env.example`.
