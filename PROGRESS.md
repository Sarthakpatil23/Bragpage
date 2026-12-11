# Bragpage — Project Progress Log

> **Last updated:** December 11, 2026  
> **Repository:** `https://github.com/Sarthakpatil23/Bragpage.git` (`main`)  
> **Status:** Phases 1–8 implemented, verified, and pushed to `main`.

---

## 1. Current Status Snapshot

Bragpage has progressed from initial idea (`IDEA.md`) to a working full-stack application with:
- A polished, responsive **landing page** (light & dark mode, bespoke inline SVG illustrations, interactive preview, FAQ, and live handle checker).
- Live **zero-cost cloud infrastructure** on **Neon Free Plan** (PostgreSQL 18.7 + S3-compatible Neon Object Storage).
- Full **JWT authentication** (`/signup`, `/login`, `/logout`, `/me`) persisted in Neon Postgres with Alembic migrations.
- A **Figma-style workspace dashboard** (`/dashboard` & `/dashboard/templates`) with miniature template previews and full DB-backed portfolio CRUD.
- **Template #1 (`Minimal Developer`)** built with pure, export-ready React + Tailwind container-query components supporting dynamic section ordering and visibility.
- A **Figma 3-Pane Studio Editor (`/editor/[id]`)** featuring a single `44px` top bar, `Wireframe | Content | Preview` modes, `@dnd-kit` sortable left Layers rail, contextual right Inspector panel covering all 9 sections (Projects, Blogs, Achievements, Tech Stack, Socials, Contact, Navbar, Footer, Page Settings), floating Tiptap selection bubble menu, undo/redo history, blended scrollbars, and debounced auto-save to Neon Postgres.

---

## 2. Chronological Development Timeline

### Phase 1 — Product Vision, Architecture & Scaffolding *(Dec 9, 2026)*
- **Commits:** `a44bfa3` (`Initial commit`), `84411e3` (`their was an idea`).
- Documented the product vision in [IDEA.md](./IDEA.md) (Path A: ready-made templates; Path B: build from scratch; hosted at `bragpage/<username>`; future Export to GitHub).
- Authored [ARCHITECTURE.md](./ARCHITECTURE.md) defining the split Next.js + FastAPI architecture, `PortfolioDocument` JSONB contract, and reserved slug list.
- Scaffolded the monorepo:
  - **Frontend (`frontend/`):** Next.js 16.5 (App Router + Turbopack), React 19, TypeScript, Tailwind CSS v4, Zod, Zustand + Zundo, `@dnd-kit`, `lucide-react`.
  - **Backend (`backend/`):** FastAPI, Pydantic v2, Async SQLAlchemy 2.x, `psycopg3`, Alembic, `boto3`, `pytest` + `pytest-asyncio`.
- Installed design/motion engineering skills (`emilkowalski/skills`, `transitions.dev`, `better-*`).

### Phase 2 — Tally-Inspired Editorial Landing Page *(Dec 9–10, 2026)*
- **Commit:** `22676ca` (`Built the landing page`).
- Designed a Tally/Notion-inspired editorial landing page ([page.tsx](./frontend/src/app/page.tsx)) with a distinct 2-accent identity: **Deep Indigo (`#4338ca`)** for actions and **Coral-Orange (`#ff4d1a`)** for brand personality.
- Implemented full **Light & Dark Mode** using CSS `light-dark()` tokens and a flash-free theme init script ([layout.tsx](./frontend/src/app/layout.tsx), [theme-toggle.tsx](./frontend/src/components/landing/theme-toggle.tsx)).
- Built bespoke inline-code SVG illustrations ([micro-illustrations.tsx](./frontend/src/components/landing/micro-illustrations.tsx), [hand-drawn.tsx](./frontend/src/components/landing/hand-drawn.tsx)):
  - Tilted laptop & mobile portfolio mockups flanking the hero with hand-drawn skribble lines, UI-accurate 5-step GitHub contribution heatmaps, and illustrated character faces—all adapting to dark mode.
- Established a global 3D tactile beveled button system ([globals.css](./frontend/src/app/globals.css), [button.tsx](./frontend/src/components/ui/button.tsx)).
- Built interactive landing sections: [hero-preview.tsx](./frontend/src/components/landing/hero-preview.tsx), [section-showcase.tsx](./frontend/src/components/landing/section-showcase.tsx), [sliding-tabs.tsx](./frontend/src/components/landing/sliding-tabs.tsx), [faq-accordion.tsx](./frontend/src/components/landing/faq-accordion.tsx), and [username-checker.tsx](./frontend/src/components/landing/username-checker.tsx).

### Phase 3 — Free-Tier Database & Object Storage Setup *(Dec 10, 2026)*
- **Neon Postgres (`ap-southeast-1`, PostgreSQL 18.7):**
  - Configured [backend/.env](./backend/.env) *(gitignored)*, [config.py](./backend/app/core/config.py) (auto-normalizing `postgresql://` → `postgresql+psycopg://` and resolving `.env` independent of CWD), and [database.py](./backend/app/core/database.py) tuned for Neon's `-pooler` (PgBouncer transaction pooling: `prepare_threshold=None`, `pool_pre_ping=True`, `pool_recycle=300`).
  - Added FastAPI `lifespan` engine disposal ([main.py](./backend/app/main.py)) and `GET /api/v1/health/db` ([health.py](./backend/app/api/v1/health.py)).
- **Object Storage Pivot (Cloudflare R2 → Neon Object Storage):**
  - Checked Cloudflare account via MCP (`code 10042`); confirmed R2 requires a payment method on file even for the free tier.
  - Switched to **Neon Object Storage** (5 GB free, \$0 per-operation charges, S3-compatible, no credit card required) in the same `ap-southeast-1` project (`bragpage-assets` public-read bucket).
  - Created [storage.py](./backend/app/core/storage.py) using `boto3`, added `GET /api/v1/health/storage`, and verified a full live upload → anonymous public HTTP `200` read → delete round-trip.

### Phase 4 — End-to-End JWT Authentication *(Dec 10, 2026)*
- **Database Migration:** Initialized async Alembic ([alembic.ini](./backend/alembic.ini), [env.py](./backend/alembic/env.py)) and applied migration `9852ddba20ac` to Neon Postgres, creating `users`, `portfolios`, and `templates`.
- **Backend Auth:**
  - Updated `User` model ([models/portfolio.py](./backend/app/models/portfolio.py)) with `password_hash`, nullable `auth_provider_id` (future OAuth ready), and `updated_at`.
  - Built [security.py](./backend/app/core/security.py) (Argon2id via `pwdlib[argon2]`, HS256 JWT via `PyJWT`, timing-attack mitigation), [deps.py](./backend/app/api/deps.py) (accepts both `Authorization: Bearer` and `HttpOnly; SameSite=Lax` cookie), and [auth.py](./backend/app/api/v1/auth.py) (`/signup`, `/login`, `/logout`, `/me`, `/check-username`).
- **Frontend Auth:**
  - Built cookie-enabled API client ([api.ts](./frontend/src/lib/api.ts), [auth.ts](./frontend/src/lib/auth.ts)) and accessible `/login` & `/signup` pages ([auth-shell.tsx](./frontend/src/components/auth/auth-shell.tsx), [login-form.tsx](./frontend/src/components/auth/login-form.tsx), [signup-form.tsx](./frontend/src/components/auth/signup-form.tsx)) with live Postgres handle availability checks and `?username=` handoff from the landing page.

### Phase 5 — Template Storage Strategy & Figma-Style Dashboard *(Dec 10, 2026)*
- **Architecture Decision:** Locked in **Approach 1 (Pure Shared Components → Exported React/Vite + Tailwind Repo)** paired with **Hybrid JSONB Storage** (~4–6 KB per portfolio in Neon Postgres, images in Neon Object Storage, zero source code in the DB).
- **Backend Portfolio CRUD:** Implemented JWT-protected [portfolios.py](./backend/app/api/v1/portfolios.py) (`GET`, `POST`, `GET /{id}`, `PATCH /{id}`, `POST /{id}/duplicate`, `DELETE /{id}`) with ownership checks and automatic unique slug generation.
- **Figma-Style Workspace UI:**
  - Built persistent left sidebar + mobile drawer ([workspace-shell.tsx](./frontend/src/components/dashboard/workspace-shell.tsx), [dashboard-provider.tsx](./frontend/src/components/dashboard/dashboard-provider.tsx)) featuring user profile, `/` search shortcut, **My Portfolios**, **Templates**, **Drafts/Published** filters, 1-click public URL copy, and Free Workspace card.
  - Built **My Portfolios** (`/dashboard`, [my-portfolios-view.tsx](./frontend/src/components/dashboard/my-portfolios-view.tsx)) with Figma Drafts-style quick-create pills, Grid/List toggle, sorting, theme-aware 16:10 preview cards, and card actions menu.
  - Built **Templates Gallery** (`/dashboard/templates`, [templates-view.tsx](./frontend/src/components/dashboard/templates-view.tsx)) with Figma Community-style search and category pills.
  - Built accessible native `<dialog>` modals for Create, Rename, and Delete ([modal-dialog.tsx](./frontend/src/components/dashboard/modal-dialog.tsx), [portfolio-modals.tsx](./frontend/src/components/dashboard/portfolio-modals.tsx)).

### Phase 6 — Template #1 (`Minimal Developer`) & Full-Width Canvas Editor *(Dec 10, 2026)*
- Cloned and analyzed reference portfolio `Vinit1936/vinitt` (`vinitpatil.me`) to extract its exact typography, palette, spacing, and section structure.
- Built **Template #1 (`Minimal Developer`)** as pure, export-ready React + Tailwind components ([vinit-developer.ts](./frontend/src/templates/vinit-developer.ts), [brand-icons.tsx](./frontend/src/components/portfolio/vinit/brand-icons.tsx), [sections.tsx](./frontend/src/components/portfolio/vinit/sections.tsx), [vinit-template.tsx](./frontend/src/components/portfolio/vinit/vinit-template.tsx)):
  - 9 sections: `Navbar`, `HeroAbout`, `ActivityHeatmap` (`github / leetcode`), `Projects`, `Blogs`, `Achievements`, `TechStack`, `Contact`, and `Footer`.
- Built the **Canvas Editor** (`/editor/[id]`, [canvas-editor.tsx](./frontend/src/components/editor/canvas-editor.tsx)):
  - Top chrome bar (Back, Canvas/Code tabs, title, live save status, Dark/Light portfolio toggle, Edit/Preview toggle, Publish placeholder, Share link).
  - Desktop (`920px`), Tablet (`720px`), and Mobile (`390px`) artboards on a dot-grid studio canvas with selectable wireframe section overlays and floating bottom dock (Select, Wireframes toggle, Preview, Zoom `75%–115%`).
- **Fixes & Refinements:**
  - **Mobile View Fix:** Replaced viewport media queries (`sm:`, `md:`, `xl:`) inside Template #1 with **CSS Container Queries (`@container` + `@[640px]:` / `@[768px]:` / `@[900px]:`)** and added a `ResizeObserver` to auto-scroll the mobile activity heatmap to the rightmost recent weeks—making the `390px` mobile artboard match `vinitpatil.me` faithfully.
  - **Full-Width Canvas:** Removed the right-hand inspector sidebar completely from `/editor/[id]` and centered the floating bottom toolbar.

### Phase 7 — Google Docs-Style Rich-Text Editing & Neon Auto-Save *(Dec 10, 2026)*
- Installed **Tiptap v3** (`@tiptap/react`, `StarterKit`, `TextStyle`, `Color`, `FontSize`, `Highlight`, `TextAlign`, `Placeholder`) and `DOMPurify`.
- Built [rich-text-editor.tsx](./frontend/src/components/editor/rich-text-editor.tsx):
  - Full-width **Google Docs Formatting Ribbon** docked beneath the editor toolbar (works cleanly even in `390px` Mobile view): Undo/Redo, Normal/H2/H3/Quote selector, Font Size stepper (`12px–28px`), Bold/Italic/Underline/Strikethrough/Inline Code, Text Color & Highlight pickers, Link URL popover, Left/Center/Right alignment, Bullet/Numbered lists, and Clear formatting.
  - Safe sanitized HTML preview renderer ([safe-html.tsx](./frontend/src/components/portfolio/vinit/safe-html.tsx)) keeping pure portfolio components free of Tiptap dependencies for export.
- Built [inline-text.tsx](./frontend/src/components/portfolio/vinit/inline-text.tsx) for direct click-to-edit text across Hero (`Hey, I'm`, avatar initials, name), Projects, Blogs, Achievements, and Footer.
- Wired `700ms` debounced auto-save to Neon Postgres (`PATCH /api/v1/portfolios/{id}` via `serializeVinitToDocument` / `hydrateVinitFromDocument`) with a live `Saving…` / `Saved` badge in the top bar.
- **Bug Fix:** Resolved caret-jumping / backwards-typing in the Hero `"Hey, I'm [VP] Vinit"` inline editor by removing React child reconciliation inside `contentEditable="plaintext-only"`, syncing `textContent` imperatively only while unfocused, and adding empty-state placeholder styling.

### Phase 8 — Figma 3-Pane Studio Redesign, Wireframe Mode & Full Section Editing *(Dec 11, 2026)*
- Authored implementation spec in [prompt.md](./prompt.md) and redesigned `/editor/[id]` to eliminate stacked chrome overload and unify the editor with Bragpage's editorial Light & Dark design system:
  - **Studio Surface System ([globals.css](./frontend/src/app/globals.css)):** Added `light-dark()` editor tokens (`--ed-*`), layered `.ed-card` surfaces, `.ed-field` inputs, `.ed-press` press feedback, smooth CSS grid-row `.ed-acc-body` accordions, and WCAG-compliant blended thin scrollbars (`.bp-scroll` with `overscroll-behavior: contain`).
  - **Single `44px` Top Bar ([editor-topbar.tsx](./frontend/src/components/editor/editor-topbar.tsx)):** Consolidated 3 stacked bars into one bar with inline-editable title, live save badge, Undo/Redo, `Wireframe | Content | Preview` mode switcher, Desktop/Tablet/Mobile viewports, independent Portfolio (`Site: Dark/Light`) and Workspace (`ThemeToggle`) theme toggles, and tactile `Share` CTA.
  - **Sortable Left Layers Panel ([layers-panel.tsx](./frontend/src/components/editor/layers-panel.tsx)):** Structured `Header` / `Page Sections` / `Footer` outline with `@dnd-kit` drag-to-reorder, concentric icon tiles, active Indigo indicator bar, eye visibility toggles, item count pills, and a 1-click Copy Route card.
  - **Contextual Right Inspector ([inspector-panel.tsx](./frontend/src/components/editor/inspector-panel.tsx)):** Card-grouped property editors for Page Settings (clickable Dark/Light mini theme cards + layout progress bar) and all 9 template sections—supporting full add/edit/reorder/delete for Projects (URLs, badges, stars, cover URL/gradients, stack chips), Blogs, Achievements, Tech Stack pills, Navbar links, Social links, Contact channels, and Footer metadata, with visual micro-previews (live tilted avatar preview, 5-step heatmap swatches, project cover thumbnails).
  - **Figma Wireframe Blueprint Mode ([wireframe-view.tsx](./frontend/src/components/editor/wireframe-view.tsx)):** Low-fi monochrome schematic blocks with direct on-canvas `@dnd-kit` drag reordering, `"Edit"` jump-to-Content action, and a `"Hidden sections"` restore tray.
  - **Floating Tiptap Selection Bubble Menu ([rich-text-editor.tsx](./frontend/src/components/editor/rich-text-editor.tsx)):** Replaced the permanent Google Docs top ribbon with a viewport-clamped floating portal toolbar triggered on text selection.
  - **Layout Persistence & Shortcuts ([vinit-developer.ts](./frontend/src/templates/vinit-developer.ts), [vinit-template.tsx](./frontend/src/components/portfolio/vinit/vinit-template.tsx), [canvas-editor.tsx](./frontend/src/components/editor/canvas-editor.tsx)):** Persisted `sectionOrder` and `hiddenSections` inside `sec_hero.props.layout` (zero backend schema changes), added Undo/Redo history, responsive `< lg` overlay drawers, and Figma shortcuts (`Ctrl/Cmd+\`, `1`/`2`/`3`, `Esc`, `Ctrl/Cmd+Z`).
- **Templates Gallery Upgrade ([templates-view.tsx](./frontend/src/components/dashboard/templates-view.tsx)):** Replaced abstract gradient placeholder cards with miniature wireframe/UI previews on a dot-grid studio backdrop for all 4 starter templates.

---

## 3. Key Architectural Decisions

| Area | Decision | Why |
|---|---|---|
| **Database** | Neon Postgres (Free Plan, `ap-southeast-1`) + `JSONB` | 1 GB free tier easily holds 10k+ ~5 KB JSONB portfolios; zero surprise billing. |
| **Asset Storage** | Neon Object Storage (`bragpage-assets`, S3-compatible) | 5 GB free, no credit card required (unlike Cloudflare R2), same region as DB, works with `boto3`. |
| **Auth** | FastAPI JWT (`PyJWT` + Argon2id) + `HttpOnly` cookie & Bearer | Self-contained, works seamlessly across browser cookies and API clients, OAuth-ready `User` schema. |
| **Templates & Export** | Pure shared React + Tailwind components + JSONB data | Zero drift between editor, hosted `/<username>`, and future Vite+React GitHub repo export; 0 extra DB bytes for code. |
| **Responsive Previews** | CSS Container Queries (`@container`, `@[640px]:`) | Artboards (`920px` / `720px` / `390px`) render true desktop/mobile layouts inside a desktop browser without iframes. |
| **Rich Text Editing** | Tiptap v3 in Editor + DOMPurify `SafeRichHtml` in Preview/Export | Full Google Docs ergonomics while keeping exported components lightweight and XSS-safe. |

---

## 4. Current Implemented Surface

### Frontend Routes (`frontend/src/app/`)
- `/` — Marketing landing page
- `/login` — Email & password login
- `/signup` — Account signup with live DB handle checker (`?username=` supported)
- `/dashboard` — Figma-style **My Portfolios** workspace (`?filter=drafts|published`)
- `/dashboard/templates` — Figma-style **Templates** gallery with miniature template previews
- `/editor/[id]` — Collapsible Figma 3-Pane Studio Editor (`Wireframe | Content | Preview`), sortable Layers, contextual Inspector, floating Tiptap bubble menu & Neon auto-save (`/editor/preview` also supported)

### Backend API (`backend/app/api/v1/`)
- `GET /api/v1/health`, `GET /api/v1/health/db`, `GET /api/v1/health/storage`
- `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `GET /api/v1/auth/check-username`
- `GET /api/v1/portfolios`, `POST /api/v1/portfolios`, `GET /api/v1/portfolios/{id}`, `PATCH /api/v1/portfolios/{id}`, `POST /api/v1/portfolios/{id}/duplicate`, `DELETE /api/v1/portfolios/{id}`

### Verification & Tests
- **Backend (`backend/tests/`):** `5 passed` against live Neon Postgres (`test_health.py`, `test_auth.py`, `test_portfolios.py`).
- **Frontend:** `npm run lint` (0 errors/warnings) and `npm run build` (Next.js 16 Turbopack + Partial Prerender) passing cleanly.

---

## 5. Remaining Roadmap (What's Next)

1. **Media Uploads (Neon Object Storage):**
   - Backend upload / presigned URL endpoint for `bragpage-assets` so users can upload profile avatars and project cover images directly from the right inspector instead of pasting image URLs.
2. **Publishing & Live Public Portfolios (`/[username]`):**
   - `POST /api/v1/portfolios/{id}/publish` copying `draft_content` → `published_content`.
   - Public SSR route `frontend/src/app/[username]/page.tsx` rendering published portfolios with SEO/OpenGraph metadata and auto-collapsing empty sections.
3. **More Starter Templates & Build-from-Scratch (Path B):**
   - Add Templates #2–#4 (`Editorial Studio`, `Campus & Fresher`, `Executive Minimal`) and extend the Wireframe mode into a full section-picker skeleton builder.
4. **Live Integrations & Export to GitHub:**
   - Live GitHub/LeetCode heatmap fetching per user handle.
   - Tree-shaken Vite + React + Tailwind GitHub repo exporter with local asset bundling.
