# Bragpage — Dashboard UI & UX Redesign Spec (`Variation A: Editorial Top-Bar + Featured Spotlight`)

Use this specification to redesign Bragpage's **Workspace Shell** and **My Portfolios (`/dashboard`)** experience into a calm, editorial, Tally/Vercel/Super.so-inspired home—eliminating the legacy 248px enterprise sidebar, showcasing each user's portfolio with authentic template previews, and aligning every surface, transition, and word of microcopy with Bragpage's brand system and installed UI/UX skills.

> **Scope Boundary:** This milestone redesigns **My Portfolios (`/dashboard`)**, the shared **Workspace Top-Bar Shell (`WorkspaceShell`)**, the **Dashboard Loading State (`DashboardProvider`)**, and the **Dashboard Modals (`portfolio-modals.tsx`, `modal-dialog.tsx`)**. The `/dashboard/templates` gallery content stays untouched for now (only a minimal top-bar offset / duplicate `ThemeToggle` cleanup so it sits cleanly beneath the new top navigation bar).

---

## 1. Objective & UX Problems Being Solved

Bragpage is a personal portfolio builder where most users maintain **1 portfolio** (Free tier) or **2–3 tailored portfolios** (Paid tier — e.g., SWE, Design, Student). The current Figma-style file-manager sidebar fails this mental model in six concrete ways:

1. **Disproportionate Chrome:** A permanent `248px` left sidebar with a team-style header (`username's space · Free`), fake static URL box (`bragpage.dev/{username}`), and dead roadmap filler (`"Templates, builder & GitHub code export coming up next."`) crowds the viewport and makes 1–2 portfolios look sparse.
2. **Contradictory Duplicate Controls:** `Drafts` and `Published` live in both the sidebar (`?filter=...`) and the page toolbar tabs; clicking the sidebar link causes the toolbar tabs to vanish. Search is duplicated between the sidebar and the Templates header.
3. **Weak Visual Hierarchy & Competing Header Pills:** Both `"New portfolio"` and `"From template"` render as identical neutral pills with tiny colored squares instead of **one unmistakable filled primary CTA** (`+ New portfolio`). The page `<h1>` (`17px`) is smaller than the empty-state `<h2>` (`18px`).
4. **Generic Fake Thumbnails & Unused API Data:** `PortfolioThumbnail` renders 3 identical gray boxes regardless of `theme_preset`, ignores `section_count` (already returned by `/api/v1/portfolios`), and hides everyday actions (`Copy URL`, `Preview`) behind an upward-opening `⋯` menu (`bottom-full`) that overlaps the card thumbnail.
5. **Visual Disconnect from Landing & Studio:** Uses flat `1px` borders and `transition-all` instead of Bragpage's warm editorial neutrals, layered `.ed-card` / `.bp-card` elevation, `.t-tabs` sliding pill controls, and `.bp-btn-primary` tactile buttons.
6. **Copy & Accessibility Issues:** Leaks database infrastructure copy (`"saved straight to your Neon Postgres workspace"`), mixes nouns (`"All files"`, `"portfolios"`, `"sites"`, `"Bragpage"`), uses `13px` inputs (causes iOS Safari zoom), lacks `scroll-padding-block-start` under sticky headers, and omits a `Skip to content` landmark link.

---

## 2. Required Skills to Read & Apply Before Executing

Before writing any code during execution, read and apply the following project skills in priority order so foundation (accessibility, layout, writing) comes before surface polish and motion:

| Skill | File Path | Exact Responsibilities in This Redesign |
|---|---|---|
| **`modern-web-guidance`** | `/home/sarthak/.gemini/config/plugins/modern-web-guidance-plugin/skills/modern-web-guidance/SKILL.md` | **Execute FIRST** for HTML/CSS/DOM patterns: sticky header scroll-padding, native `<dialog>`, responsive container/media queries, accessible menus, dark mode `light-dark()`, and CWV hygiene. |
| **`better-accessibility`** | `.agents/skills/better-accessibility/SKILL.md` | WCAG 2.2 AA compliance: `Skip to main content` link, single `<h1>` outline (`<h2>` in modals), full keyboard navigation (Escape/Arrow/Tab in account & card action menus), `:focus-visible` rings (≥ 3:1 contrast), ≥ 24×24px (aim 40–44px) hit targets, `role="status"` polite live region for copy/filter announcements, `prefers-reduced-motion` guards, and 320px / 200% zoom reflow. |
| **`better-layout`** | `.agents/skills/better-layout/SKILL.md` | Group with space (≥ 2× gap between groups vs within), **one primary action per view**, logical alignment edges (`max-w-[1120px]`), `min-width: 0` on truncating flex children, `flex-shrink: 0` on icons/avatars, `minmax(0, 1fr)` on grid tracks, `scroll-padding-block-start` matching sticky top-bar height (`56px`). |
| **`better-writing`** | `.agents/skills/better-writing/SKILL.md` | Single consistent vocabulary (**"Portfolio"** everywhere — never `"All files"` or `"sites"`), verb-first buttons (`Open in Studio`, `Copy link`, `Create portfolio`, `Delete portfolio`), sentence case policy, zero internal jargon (remove `"Neon Postgres"`), constructive empty & filtered-empty states with clear next actions, `Intl.RelativeTimeFormat` / `Intl.DateTimeFormat` & clean pluralization. |
| **`better-typography`** | `.agents/skills/better-typography/SKILL.md` | Descending heading scale (`26–28px` `<h1>` with `-0.025em` tracking → `18–20px` spotlight title → `15px` section headings → `13.5–14px` card titles), unitless `line-height`, `font-variant-numeric: tabular-nums` on counts/dates, `text-wrap: balance` on headings / `pretty` on descriptions, `16px` mobile font-size (`text-base sm:text-sm`) on search/modal inputs to prevent iOS zoom, smart typographic punctuation (`…`, `—`, `·`), selectable text (never `select-none` on content text). |
| **`better-colors`** | `.agents/skills/better-colors/SKILL.md` | Strict reuse of Bragpage's semantic tokens (`--color-bg-page`, `--color-bg-surface`, `--color-text-*`, `--color-cta-solid`, `--color-brand-accent`, `--ed-*`, `--dash-*`), **fill exactly one primary action per view** (`bp-btn-primary`), pair every status hue (`Live` emerald / `Draft` neutral) with text + dot/icon cue, maintain ≥ 4.5:1 text contrast and ≥ 3:1 UI boundary contrast in both Light and Dark mode. |
| **`better-ui`** | `.agents/skills/better-ui/SKILL.md` | **Shadows for elevation, borders for structure** (reuse `.ed-card` / `.bp-card` layered shadow recipes with `border: 1px solid transparent` for forced-colors safety), concentric border radius (`outer = inner + padding`), optical alignment (`2px` less padding on icon side of buttons), `overscroll-behavior: contain` on overlays/menus, `@media (hover: hover)` gating on hover lifts/overlays, uniform Lucide icon strokes (`1.75` for nav/headers, `1.5`–`1.75` for UI chrome). |
| **`emil-design-eng`** | `.agents/skills/emil-design-eng/SKILL.md` | Craft micro-interactions: **zero `transition-all`** (always specify exact properties), tactile `:active` press scale (`scale(0.97)` on `.ed-press` / `.bp-btn-*`), origin-aware dropdown menus (`transform-origin: top right`, enter from `scale(0.96)` + `opacity: 0` — never `scale(0)`), asymmetric enter/exit timing, crisp `150–200ms` `--ease-out-ui` curves, no animation on high-frequency keyboard actions. |
| **`better-motion`** & **`transitions-dev`** | `.agents/skills/better-motion/SKILL.md`<br>`.agents/skills/transitions-dev/SKILL.md` | Use existing `.t-tabs` sliding segmented control (`16-tabs-sliding.md`) for `All / Published / Drafts` filter tabs, `05-menu-dropdown.md` origin-aware dropdown pattern for Account & Card menus, `09-icon-swap.md` crisp cross-fade for `Copy` ↔ `Copied` check icon, and `14-skeleton-reveal.md` for initial dashboard load → content reveal. |
| **`fix-layout-shift`** | `.agents/skills/fix-layout-shift/SKILL.md` | Match skeleton shell geometry to the loaded Editorial Top-Bar + Spotlight layout so initial hydration/auth fetch produces near-zero CLS; reserve fixed aspect ratios (`aspect-[16/10]`) on all preview stages and tabular widths on counts. |
| **`break-ui`** | `.agents/skills/break-ui/SKILL.md` | Post-implementation stress-testing: 0 portfolios, 1 portfolio, 2 portfolios, 8+ portfolios, ultra-long 100-character portfolio titles & 40-char slugs, 320px mobile width, 200% zoom, rapid filter/search toggling, light & dark themes. |

---

## 3. Codebase Context (Files to Read Before Editing)

- `frontend/src/app/globals.css` — Brand & studio tokens (`--color-*`, `--dash-*`, `--ed-*`, `.bp-btn-primary`, `.bp-btn-secondary`, `.bp-card`, `.ed-card`, `.ed-press`, `.t-tabs`).
- `frontend/src/app/dashboard/layout.tsx` — Wraps `/dashboard` and `/dashboard/templates` in `DashboardProvider` + `WorkspaceShell`.
- `frontend/src/app/dashboard/page.tsx` — Renders `MyPortfoliosView` (`export const instant = false`).
- `frontend/src/components/dashboard/dashboard-provider.tsx` — Auth check (`fetchCurrentUser`), portfolio CRUD state, search state, modal states.
- `frontend/src/components/dashboard/workspace-shell.tsx` — Current 248px sidebar shell (to be replaced with Editorial Top-Bar shell).
- `frontend/src/components/dashboard/my-portfolios-view.tsx` — Current My Portfolios page (to be redesigned into Spotlight + Grid/List + Quick-Start Strip).
- `frontend/src/components/dashboard/templates-view.tsx` — Source of `TemplateMiniPreview` artwork (extract into a shared preview component so Dashboard cards and Templates gallery share one authentic miniature renderer!) + minor top-bar compatibility tweak.
- `frontend/src/components/dashboard/portfolio-modals.tsx` & `modal-dialog.tsx` — Create, Rename, Delete modals.
- `frontend/src/components/landing/theme-toggle.tsx` — Existing zero-flash `light-dark()` theme switcher.
- `frontend/src/lib/portfolios.ts` — `PortfolioSummary` contract (`id`, `slug`, `title`, `is_published`, `published_at`, `created_at`, `updated_at`, `theme_preset`, `theme_mode`, `accent_color`, `section_count`).

---

## 4. Visual Architecture & Layout Blueprint

### 4.1 Overall Page Skeleton (`Editorial Top-Bar + Featured Spotlight`)

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  [Skip to content] (sr-only, visible on Tab)                               │
│  bragpage*       ( Portfolios | Templates )           ☀/☾   [ SP ▾ ]      │  ← 56px sticky top bar
├────────────────────────────────────────────────────────────────────────────┤
│                                                                            │
│   max-w-[1120px] centered container · px-5 sm:px-8 · py-8 sm:py-10         │
│                                                                            │
│   Your portfolios                                     [ + New portfolio ]  │  ← Page Header (1 primary CTA)
│   Design, preview, and publish your personal sites.                        │
│                                                                            │
│   ┌──────────────────────────────────────────────────────────────────────┐ │
│   │  ┌─────────────────────────────┐   ● Live · Edited 2m ago            │ │  ← Featured Spotlight Card
│   │  │ · · · · · · · · · · · · · · │                                     │ │    (shown when user has ≥1
│   │  │   ┌─────────────────────┐   │   Software Engineer Portfolio       │ │     portfolio & no active
│   │  │   │  Authentic Template │   │   bragpage.dev/sarthak  [Copy] [↗]  │ │     search/filter hides it)
│   │  │   │  Mini Preview       │   │                                     │ │
│   │  │   │  (vinit-developer / │   │   Minimal Developer · 6 sections    │ │
│   │  │   │   dark / accent)    │   │   Dark mode                         │ │
│   │  │   └─────────────────────┘   │                                     │ │
│   │  │ · · · · · · · · · · · · · · │   [ Open in Studio → ] [Preview] ⋯  │ │
│   │  └─────────────────────────────┘                                     │ │
│   └──────────────────────────────────────────────────────────────────────┘ │
│                                                                            │
│   More portfolios (or "All portfolios" when filtering)                     │
│   ( All 3 | Published 1 | Drafts 2 )    [ 🔍 Search... / ] [Sort ▾] ⊞ ☰    │  ← Unified Toolbar (1 place!)
│                                                                            │
│   ┌──────────────────────────┐  ┌──────────────────────────┐               │  ← 2-col (sm) / 3-col (lg)
│   │  [ Authentic Template    │  │  [ Authentic Template    │               │    Portfolio Cards Grid
│   │    Mini Preview on dot   │  │    Mini Preview on dot   │               │    (or Clean Table/List view)
│   │    studio stage ]        │  │    studio stage ]        │               │
│   ├──────────────────────────┤  ├──────────────────────────┤               │
│   │  Design Portfolio      ⋯ │  │  Campus Fresher        ⋯ │               │
│   │  ○ Draft · /design       │  │  ○ Draft · /campus       │               │
│   │  4 sections · 2d ago     │  │  5 sections · 5d ago     │               │
│   └──────────────────────────┘  └──────────────────────────┘               │
│                                                                            │
│   ──────────────────────────────────────────────────────────────────────   │
│   Start from a template                                  Browse all →      │  ← Compact Starter Strip
│   ┌────────────────────┐ ┌────────────────────┐ ┌────────────────────┐     │    (1-click launch or draft)
│   │ Minimal Dev [Ready]│ │ Editorial Studio   │ │ Campus & Fresher   │     │
│   │ Dark · 6 sections  │ │ Light · Coming soon│ │ Light · Coming soon│     │
│   └────────────────────┘ └────────────────────┘ └────────────────────┘     │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Detailed Component Specifications

### 5.1 Shared Editorial Top-Bar (`workspace-shell.tsx`)
Replace the entire `248px` fixed sidebar and mobile drawer with a clean, `56px`-tall sticky top navigation bar (`h-14`, `sticky top-0 z-30`, `border-b border-[var(--color-border-hairline)]`, `bg-[var(--color-bg-page)]/88 backdrop-blur-md`):

- **Skip Link:** First focusable element: `<a href="#workspace-main" className="sr-only focus:not-sr-only ...">Skip to content</a>`.
- **Inner Container:** `mx-auto flex h-14 w-full max-w-[1120px] items-center justify-between gap-4 px-5 sm:px-8` — aligns on the **exact same vertical leading/trailing edges** as the page content below (`better-layout`: "Align to shared edges").
- **Left Zone:**
  - Bragpage Playfair wordmark (`bragpage*`) linking to `/dashboard`.
  - Subtle vertical hairline divider (`hidden sm:block h-4 w-px bg-[var(--color-border-hairline)]`).
  - Primary nav tabs (`<nav aria-label="Workspace">`):
    - `Portfolios` (`/dashboard`, with subtle `tabular-nums` count badge when `portfolios.length > 0`)
    - `Templates` (`/dashboard/templates`)
    - Active state uses crisp pill highlight (`bg-[var(--color-bg-subtle)] text-[var(--color-text-heading)] font-semibold`) + `aria-current="page"`.
    - On narrow mobile (`< 640px`), the 2 nav tabs stay cleanly accessible right in the top bar (no heavy off-canvas drawer needed for 2 links!) or compact segmented row directly beneath if `< 360px` so nothing clips at `320px`.
- **Right Zone:**
  - `ThemeToggle` (compact ghost icon button, `h-8 w-8`).
  - **User Account Menu Button:** Circular initials avatar (`h-8 w-8`, `bg-[var(--color-cta-solid)]`, `text-white`, `text-[11.5px] font-bold`, `flex-shrink: 0`) + subtle chevron (`hidden sm:inline`).
  - **Account Popover (`role="menu"`, origin `top right`):**
    - Displays user's `display_name`, `@username`, and email (if available on `AuthUser`).
    - Plan badge row (`Free plan` — concise, factual, no roadmap filler).
    - Quick link: `Back to homepage` (`/`).
    - Divider + `Log out` button (with loading spinner while `loggingOut`).
    - Closes on `Escape`, outside click, and restores focus to trigger button.
- **Scroll Offset:** Add `scroll-padding-block-start: 72px` on `html` / main scroller so focused elements never tuck under the `56px` sticky bar (`better-layout` / WCAG 2.4.11).
- **Templates Route Compatibility:** Because `/dashboard/templates` renders inside `WorkspaceShell`, update `TemplatesView`'s internal sticky header from `top-0` to `top-14` and remove its redundant `<ThemeToggle />` (since `ThemeToggle` now lives permanently in the top bar). Touch nothing else in `TemplatesView`.

---

### 5.2 Authentic Shared Portfolio Preview Component (`portfolio-preview-thumb.tsx`)
Extract and upgrade the miniature template artwork into a dedicated reusable component `frontend/src/components/dashboard/portfolio-preview-thumb.tsx`:

- **Real Template Matching:** Maps `portfolio.theme_preset` (`"vinit-developer"`, `"editorial-designer"`, `"student-minimal"`, `"executive-brief"`, or fallback `"minimal-dark"` / `"minimal-light"`) to a crisp, accurate miniature layout rendered in the portfolio's real `theme_mode` (`dark` vs `light`) and `accent_color`!
  - For `vinit-developer` (and default dark/light developer portfolios): renders the mini top navbar, `"Hey, I'm [initials] {portfolio.title}"` squircle hero, real 5-step GitHub heatmap strip, and 2-column project cards tinted with `accent_color`.
  - For `editorial-designer`, `student-minimal`, and `executive-brief`: renders each template's authentic layout skeleton tinted with the portfolio's `theme_mode` & `accent_color`.
- **Studio Dot-Grid Stage:** Wraps the miniature site frame inside a subtly recessed studio canvas (`bg-[var(--ed-canvas-bg)]` with `radial-gradient(var(--ed-canvas-dot) 1px, transparent 1px)` at `14px` spacing) and gives the miniature card a realistic `1px` inset hairline (`ring-1 ring-black/10 dark:ring-white/10`) and soft elevation shadow (`better-ui`: image/frame outline rule).
- **Hover Micro-Interaction (`@media (hover: hover)` only):** Subtle `-translate-y-0.5` lift on the inner frame (`duration-200 ease-[var(--ease-out-ui)]`) — never `transition-all`.

---

### 5.3 My Portfolios Page States (`my-portfolios-view.tsx`)

The page adapts cleanly to **4 distinct real-world states** so it never feels awkward or empty:

#### State 1: Initial Auth/Data Loading (`dashboard-provider.tsx`)
- Replace the blank full-screen spinner with a **zero-CLS Skeleton Shell** matching the exact `56px` Top Bar + Page Header + Featured Spotlight Card silhouette using soft pulse blocks (`prefers-reduced-motion` disables pulse animation). Cross-fades smoothly into real content when `loading` flips to `false`.

#### State 2: Zero Portfolios (`portfolios.length === 0`) — First-Run Onboarding Launchpad
- No useless filter tabs or sort dropdowns when there are 0 portfolios!
- Clean editorial welcome header: `"Welcome, {firstName}"` + `"Create your portfolio in minutes—start from a curated template or a blank canvas."`
- **Two-Path Onboarding Showcase (matches `IDEA.md` Path A & Path B):**
  1. **Featured Flagship Template Card (`Minimal Developer`):** Wide horizontal card with the authentic dark developer miniature preview on the left, section badges (`About`, `Activity`, `Projects`, `Blogs`, `Timeline`, `Stack`), and two clear buttons: primary filled **`Use Minimal Developer`** (1-click creates & opens editor immediately with loading spinner!) + secondary **`Preview template`** (`/editor/preview`).
  2. **Secondary Row (2 compact cards):**
     - **Start from blank canvas:** Opens `CreatePortfolioModal` with clean title/slug/mode/accent controls.
     - **Explore all templates:** Links to `/dashboard/templates`.

#### State 3: Active Workspace (`portfolios.length >= 1`)
1. **Page Header Row:**
   - Left: `<h1>` `"Your portfolios"` (`text-[26px] sm:text-[28px] font-bold leading-[1.15] tracking-[-0.025em] text-[var(--color-text-heading)] text-balance`) + concise 1-line subtitle (`text-[14px] text-[var(--color-text-muted)]`).
   - Right: **Single filled primary CTA** `.bp-btn-primary.bp-btn-sm` → **`+ New portfolio`** (opens `CreatePortfolioModal`).
   - *(Note: No competing `"From template"` button in the top header—`Templates` is right in the top bar and surfaced in the bottom starter strip, preserving `better-layout`'s one-primary-action rule.)*

2. **Featured Spotlight Card (Hero Anchor):**
   - **Selection logic:** Automatically features the user's **most recently edited Live portfolio**, or if none are live yet, their **most recently edited Draft** (when `activeFilter === "all"` and `searchQuery === ""`).
   - **Layout:** Elevated `.ed-card` surface (`rounded-[16px]`, responsive 2-column grid `lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]`, overflow-visible for dropdowns while inner media clips at `rounded-[12px]` — obeying concentric radius `16px outer = 12px inner + 4px` or clean `p-3` inset!).
   - **Left Column:** Large `16:10` Studio Dot-Grid Preview Stage rendering `<PortfolioPreviewThumb portfolio={featured} size="lg" />` wrapped in a clickable `<Link href={`/editor/${featured.id}`}>`.
   - **Right Column (`p-5 sm:p-6 flex flex-col justify-between`):**
     - **Top Status Strip:**
       - Status pill with redundant dot + text cue: `● Live` (`bg-[var(--color-success-tint)] text-[var(--color-success-text)]`) or `○ Draft` (`bg-[var(--dash-pill-bg)] text-[var(--color-text-secondary)]`).
       - Relative timestamp (`Edited 2m ago`, `tabular-nums`, muted).
     - **Identity Block:**
       - Portfolio title (`<h2>`, `text-[20px] sm:text-[22px] font-bold tracking-[-0.02em] leading-[1.2]`, `truncate` with `title` attribute / accessible expansion if huge).
       - **Interactive URL Bar:** Monospace pill `bragpage.dev/{featured.slug}` with **1-click Copy button** (uses crisp `Copy` ↔ `Check` icon swap + polite `role="status"` announcement `"Portfolio link copied"`) and, when published, a subtle external open icon button (`aria-label="Open live portfolio"`).
     - **Metadata Row (real API fields only):**
       - Template preset label (e.g., `Minimal Developer`), `section_count` (`6 sections`), and `theme_mode` (`Dark` / `Light`) + tiny `accent_color` swatch dot, separated by subtle middle dots (`·`).
     - **Action Row:**
       - Primary CTA: `<Link href={`/editor/${featured.id}`} className="bp-btn-primary bp-btn-sm">` → **`Open in Studio`** + trailing arrow.
       - Secondary CTA: `<button>` **`Copy link`** (or `Duplicate` / `Preview`) — neutral `.bp-btn-secondary.bp-btn-sm`.
       - Overflow menu button (`⋯`, `h-[34px] w-[34px]`) opening **downward** (`top-full right-0 mt-1.5`, `transform-origin: top right`) with `Rename`, `Duplicate`, `Copy URL`, divider, `Delete`.

3. **Portfolio Collection Section (Controls + Grid/List):**
   - **When `portfolios.length === 1`:**
     - Do **not** clutter the screen with empty filter tabs, sort selects, or a duplicate grid card! The single portfolio is already showcased royally in the Spotlight Card. Directly below it, render a clean, slim **"Create another or start from a template"** section (see Section 5.4).
   - **When `portfolios.length >= 2` (or when a filter/search is active):**
     - **Unified Toolbar Row (zero duplication!):**
       - Left: Sliding pill segmented control (reusing Bragpage's `.t-tabs` / `.t-tab` / `.t-tabs-pill` CSS in `globals.css`!) with real `tabular-nums` counts:
         - `All (N)` · `Published (P)` · `Drafts (D)`
         - Syncs gracefully if the user arrives via `/dashboard?filter=drafts` or `/dashboard?filter=published` (initializing/reflecting URL query param without hiding the tabs!).
       - Right:
         - **Single Search Input:** `text-base sm:text-[13px]` (16px on mobile to prevent iOS Safari zoom!), `h-9`, `/` keyboard shortcut badge (hidden when focused or non-empty), clear `×` button when non-empty.
         - **Sort Control:** Clean custom or well-styled select (`Last edited`, `Newest created`, `Alphabetical`).
         - **View Toggle:** Compact Grid (`⊞`) / List (`☰`) segmented toggle (`h-9`).
     - **Grid View (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5`):**
       - When Spotlight is shown (`activeFilter === "all" && !searchQuery`), grid displays the **remaining portfolios** (`otherPortfolios`) plus a subtle `+ New portfolio` dashed card at the end so the featured portfolio isn't duplicated right beneath itself!
       - When filtering (`Published`, `Drafts`) or searching (`searchQuery !== ""`), Spotlight hides cleanly and the Grid/List displays **all matching portfolios** uniformly.
       - **Redesigned Portfolio Card:**
         - Surface: `.ed-card .ed-card-interactive` (`rounded-[14px]`, **no** `overflow-hidden` on the outer card so the downward `⋯` menu never gets clipped—apply `overflow-hidden rounded-t-[13px]` only on the thumbnail container!).
         - Top: `<PortfolioPreviewThumb portfolio={p} size="sm" />` with clean status badge (`Live` / `Draft`) anchored bottom-right.
         - Footer (`p-3.5`):
           - Row 1: Portfolio title (`truncate`, `text-[14px] font-semibold`) + `⋯` actions menu (opens downward, origin `top right`) + quick-copy URL icon button (`Copy` ↔ `Check`) so copying a link takes **1 click**, not 2!
           - Row 2: Monospace slug (`/{p.slug}`) · `{p.section_count} sections` · relative time (`Edited 3d ago`, `tabular-nums`).
     - **List View:**
       - Clean elevated card container (`.ed-card`) with `divide-y divide-[var(--color-border-hairline)]`, showing mini template color badge, title + `bragpage.dev/{slug}`, `section_count` (`hidden md:inline`), relative updated time, `Live / Draft` pill, 1-click `Open` button, and `⋯` menu.

#### State 4: Filtered / Search Empty State
- When `filteredPortfolios.length === 0` (but `portfolios.length > 0`):
  - Names the exact cause (`No portfolios match "foo"` or `No published portfolios yet`), keeps the filter toolbar visible above it, and provides a 1-click **`Clear filters`** button (and for empty `Published` tab, a helpful cue: `"Open any draft in Studio and click Publish to make it live."`).

---

### 5.4 Bottom Quick-Start Templates Strip (My Portfolios Home)
Placed cleanly below the portfolios section (`mt-12 pt-8 border-t border-[var(--color-border-hairline)]`):
- Header: `Start from a template` (`text-[15px] font-semibold`) + `Browse all templates →` link (`/dashboard/templates`).
- 3 compact horizontal starter cards (`grid-cols-1 sm:grid-cols-3 gap-3.5`):
  - **Minimal Developer** (`Ready` badge — clicking directly clones & launches `/editor/[newId]` with inline spinner, zero extra modal friction).
  - **Editorial Studio** (`Coming soon` / `Start draft` — clearly distinguished, opens create modal pre-filled with preset).
  - **Campus & Fresher** (`Coming soon` / `Start draft`).
- Keeps template discovery effortless right from `/dashboard` without hijacking the primary header or duplicating the full gallery.

---

### 5.5 Modal & Copy Cleanups (`portfolio-modals.tsx` & `modal-dialog.tsx`)
1. `modal-dialog.tsx`: Change modal title element from `<h1>` to `<h2>` so the page maintains a single semantic `<h1>` outline (`better-accessibility`). Add smooth `@starting-style` fade + `scale(0.98)` entrance guarded by `@media (prefers-reduced-motion: no-preference)`.
2. `portfolio-modals.tsx`:
   - Remove `"Create a fresh draft saved straight to your Neon Postgres workspace."` → replace with `"Pick a name, URL slug, and starting canvas theme. You can change everything later."`
   - Ensure all modal `<input>` controls remain `16px` (`bp-input`) and have clear inline validation on submit.
   - Ensure `CreatePortfolioModal` CTA reads `"Create portfolio"` (matching `"New portfolio"` vocabulary consistently).
   - Ensure `DeletePortfolioModal` destructive button reads `"Delete portfolio"`, uses distinct danger red, and focuses `"Cancel"` by default (already good — verify focus return to triggering element on close).

---

## 6. Design Token, Elevation & Motion Rules (`globals.css`)

Reuse existing tokens and add only minimal, semantic dashboard utilities in `frontend/src/app/globals.css`:

- **Colors:**
  - Page canvas: `--color-bg-page` (`#ffffff` light / `#0e0e10` dark) — matches landing page warmth and gives `.ed-card` surfaces crisp figure-ground separation (replacing the muddy `--dash-canvas-bg` gray in dark mode if needed, or tuning `--dash-canvas-bg` cleanly so cards pop gently).
  - Card surfaces: reuse `.ed-card` and `.ed-card-interactive` layered shadow elevation (`border: 1px solid transparent` + ring shadow + soft ambient shadow + top inner highlight).
  - Primary CTA: `.bp-btn-primary.bp-btn-sm` (Indigo 3D beveled button — used **once** in header + **once** inside Spotlight card as `Open in Studio`).
  - Secondary buttons: `.bp-btn-secondary.bp-btn-sm`.
- **Origin-Aware Dropdown Utility (`.dash-menu`):**
  - `transform-origin: top right;`
  - Enters from `opacity: 0; transform: scale(0.96) translateY(-4px);` using `@starting-style` over `160ms var(--ease-out-ui)`.
  - `overscroll-behavior: contain;`
  - Guarded with `@media (prefers-reduced-motion: reduce)` → opacity-only fade (`120ms ease`), zero transform.
- **Icon Cross-Fade (`.dash-icon-swap`):**
  - Follows `better-motion` / `transitions-dev` (`09-icon-swap.md`): Copy ↔ Check icons stay mounted in a `relative h-3.5 w-3.5` wrapper and cross-fade with `opacity`, `scale(0.6 → 1)`, and `blur(2px → 0)` over `200ms var(--ease-out-ui)` (opacity-only under reduced motion).
- **Sticky Header Scroll Offset:**
  - `html { scroll-padding-block-start: 72px; }` so keyboard Tab focus never lands hidden beneath the `56px` sticky top bar.
- **No `transition-all` anywhere** in touched dashboard files.

---

## 7. File-by-File Execution Plan

| Order | File | Action | Details |
|---|---|---|---|
| 1 | `frontend/src/app/globals.css` | Edit | Add `scroll-padding-block-start: 72px`, `.dash-menu` (`@starting-style` origin-aware dropdown + reduced-motion guard), `.dash-icon-swap`, and subtle `.dash-spotlight` polish tokens. |
| 2 | `frontend/src/components/dashboard/portfolio-preview-thumb.tsx` | **Create** | Shared authentic miniature template preview component (`vinit-developer`, `editorial-designer`, `student-minimal`, `executive-brief`, plus dark/light/accent adaptation) inside the dot-grid studio stage. |
| 3 | `frontend/src/components/dashboard/workspace-shell.tsx` | Rewrite | Replace 248px sidebar + mobile drawer with the `56px` Editorial Top-Bar (`Skip to content`, `bragpage*` wordmark, `Portfolios` / `Templates` nav pills, `ThemeToggle`, origin-aware Account dropdown menu). |
| 4 | `frontend/src/components/dashboard/dashboard-provider.tsx` | Edit | Replace blank centered loading spinner with a matching zero-CLS Top-Bar + Spotlight skeleton loader; keep all auth & CRUD logic intact. |
| 5 | `frontend/src/components/dashboard/my-portfolios-view.tsx` | Rewrite | Implement Variation A: Page header (single primary CTA), Featured Spotlight Card, unified toolbar with `.t-tabs` sliding pill filter + single `/` search + sort + Grid/List toggle, redesigned portfolio cards with 1-click Copy & downward origin-aware `⋯` menu, zero-portfolio onboarding launchpad, filtered empty state, bottom Quick-Start Templates strip, and polite `role="status"` live region. |
| 6 | `frontend/src/components/dashboard/modal-dialog.tsx` & `portfolio-modals.tsx` | Edit | Fix modal heading to `<h2>`, add subtle `@starting-style` entrance (reduced-motion safe), clean up `"Neon Postgres"` copy, unify `"Create portfolio"` wording. |
| 7 | `frontend/src/components/dashboard/templates-view.tsx` | Minimal Edit | Adjust sticky header offset (`top-14`) and remove duplicate `<ThemeToggle />` so `/dashboard/templates` integrates seamlessly under the new top bar without changing the templates page design. |

---

## 8. Verification & Stress-Test Checklist

Before marking execution complete, verify every item below (both in code and live on `http://localhost:3000/dashboard`):

1. **Build & Type Safety:** Run `npm run lint` and `npx tsc --noEmit` in `frontend/` with zero errors; verify `/dashboard` and `/dashboard/templates` return HTTP `200` with zero Next.js instant-navigation or hydration warnings.
2. **Visual & Theme Inspection (Light + Dark Mode):**
   - Inspect `/dashboard` in both Light and Dark themes (via `ThemeToggle`).
   - Confirm layered card shadows, crisp contrast on `Live` / `Draft` badges, readable monospace URLs, and aligned `1120px` outer edges between Top-Bar and page content.
3. **Interactive Flows:**
   - `/` focuses search; `Escape` clears/blurs or closes open dropdowns and modals.
   - Sliding `.t-tabs` pill animates smoothly between `All`, `Published`, and `Drafts` (and respects `?filter=drafts` / `?filter=published` links).
   - 1-click `Copy` URL copies `https://bragpage.dev/{slug}`, swaps icon smoothly, and announces via polite `role="status"`.
   - `⋯` card menu opens downward without clipping on both Spotlight card and bottom-row Grid/List cards (`Open in Studio`, `Rename`, `Duplicate`, `Copy URL`, `Delete`).
   - Account menu opens from top-right avatar and logs out cleanly.
   - `Create`, `Rename`, `Duplicate`, and `Delete` flows all update UI state immediately.
4. **Edge Cases & Responsive Stress-Test (`break-ui` + `better-accessibility`):**
   - Test **0 portfolios**, **1 portfolio**, and **multiple portfolios** states.
   - Verify **320px mobile width** and **200% zoom** reflow with zero horizontal overflow and zero clipped buttons.
   - Verify `16px` input size on mobile (no iOS zoom), `tabular-nums` on counts/timestamps, keyboard-only Tab traversal with visible focus rings, and `prefers-reduced-motion: reduce` behavior.
   - Verify `/dashboard/templates` still renders cleanly beneath the new `56px` Top Bar with no overlapping sticky header.
