# Bragpage — Direct On-Canvas Editing, Live GitHub Heatmap & Media Uploads Prompt

Use this prompt to upgrade Bragpage's **Template Editor (`/editor/[id]`)**, **Template #1 (`Minimal Developer`)**, and **FastAPI Backend** so users can edit **every link, image, and activity heatmap directly on the portfolio canvas**—without ever having to hunt through the right sidebar—while keeping the right inspector, undo/redo history, auto-save, and pure export-ready template components completely in sync.

---

## 1. Objective & User Experience Goals

Currently, text fields on the canvas (`InlineText` and Tiptap bio) can be edited inline, while **links, social icons, images, and the activity heatmap** require selecting a section and digging into the right-hand Inspector. Furthermore, the Activity Heatmap renders hardcoded placeholder data and image fields only accept pasted URLs.

This milestone makes the canvas feel truly **direct-manipulation and self-explanatory**:

1. **Direct On-Canvas Link & Action Editing (Everywhere):**
   - Clicking **any icon, link, button, or pill** on the portfolio in `Content` edit mode (e.g., clicking the `X` icon, `GitHub` icon, `LinkedIn` icon, a Navbar link, a Project's `Live` or `GitHub` link, a Blog's article link, an Achievement's `Certificate` link, a Contact action button, or a Footer social icon) opens a **crisp, viewport-clamped floating popover** anchored right to that element so the user can insert, edit, test, or remove the link immediately.
2. **Blurred-to-Live Dynamic GitHub (and LeetCode) Activity Heatmap:**
   - By default (when no GitHub profile is connected yet), the heatmap renders **blurred out** behind an inviting on-canvas connect card (`Connect your GitHub profile`) where the user pastes their GitHub profile URL or username.
   - Submitting dynamically fetches their **real 52-week contribution graph** from GitHub via a backend proxy endpoint, smoothly unblurs the heatmap, and persists the snapshot into `draft_content` so reloads and `Preview` render instantaneously with zero layout shift.
3. **Click-Anywhere Image Upload (Computer Upload via Neon Object Storage OR Image URL):**
   - Clicking **any image slot** on the canvas—specifically the **Hero squircle avatar** and **Project cover thumbnails** (designed as a reusable pattern for all future templates)—opens a floating media picker popover offering:
     - **Upload from computer** (click or drag-and-drop → uploads to Neon Object Storage `bragpage-assets` via FastAPI).
     - **Paste image URL** (with live preview & validation).
     - **Clear / fallback option** (revert Hero avatar back to editable initials; revert Project cover back to customizable gradient swatches).

---

## 2. Required Skills to Read & Apply Before Coding

Before designing or writing code, **read and apply the following project skills** so the popovers, motion, accessibility, copy, and layout behavior meet Bragpage's quality bar:

| Skill | When & Why to Use It |
|---|---|
| **`modern-web-guidance`** | **Read FIRST** before writing any frontend HTML/CSS/DOM code (popovers, anchor/viewport clamping, file upload inputs, drag-and-drop, forms, validation, security, and CWV). |
| **`emil-design-eng`** | Apply to all floating popovers (`InlineLinkPopover`, `InlineImagePopover`, `ActivityConnectOverlay`): popover transform-origin, hover/press feedback, subtle micro-interactions, and non-intrusive edit affordances on the canvas. |
| **`better-ui`** | Use for surface polish, border radius, shadow elevation, optical alignment, and icon states so editor popovers feel cohesive with `--ed-*` studio tokens in both Light and Dark mode. |
| **`better-accessibility`** | Apply to keyboard navigation, ARIA attributes (`aria-haspopup="dialog"`, `aria-expanded`), initial input focus when opening a popover, `Escape` to dismiss, focus return to the trigger element, and accessible upload dropzones. |
| **`better-motion`** + **`transitions-dev`** (or **`transitions-polish`**) | Use exact, restrained timing and easing for popover enter/exit, the smooth unblur reveal when the live GitHub heatmap loads, and upload progress/success states—respecting `prefers-reduced-motion: reduce`. |
| **`better-writing`** | Use for crisp, concise UI microcopy across popover labels, placeholders (`https://x.com/yourhandle`), empty states, upload limits, and GitHub error messages. |
| **`fix-layout-shift`** | Ensure zero CLS when the blurred heatmap reveals real data, when avatar initials swap to an uploaded photo, or when a project gradient swaps to an uploaded cover image. |
| **`break-ui`** | After implementing, stress-test worst cases: 390px Mobile artboard popover clamping, ultra-long URLs, broken image links, 0-contribution GitHub accounts, non-existent usernames, and rapid clicking between icons. |

---

## 3. Read These Files First (Codebase Context)

Inspect these existing files before editing so types, tokens, persistence, and backend patterns stay 100% aligned:

- `PROGRESS.md` & `prompt.md` — Architecture decisions, design tokens, and Figma 3-pane studio conventions.
- `frontend/src/templates/vinit-developer.ts` — `VinitTemplateData`, `VINIT_DEVELOPER_PRESET`, `serializeVinitToDocument`, `hydrateVinitFromDocument`.
- `frontend/src/components/portfolio/vinit/vinit-template.tsx` — Pure export-ready template shell.
- `frontend/src/components/portfolio/vinit/sections.tsx` — All 9 template sections (`Navbar`, `Hero`, `Activity`, `Projects`, `Blogs`, `Achievements`, `TechStack`, `Contact`, `Footer`).
- `frontend/src/components/portfolio/vinit/inline-text.tsx` — Reference for inline click-to-edit UX.
- `frontend/src/components/editor/canvas-editor.tsx` — Top-level editor state, undo/redo history, `700ms` auto-save, keyboard shortcuts.
- `frontend/src/components/editor/inspector-panel.tsx` — Right sidebar inspector (must stay 100% synced with on-canvas edits).
- `frontend/src/components/editor/rich-text-editor.tsx` — Reference for the existing viewport-clamped portal floating bubble menu (`createPortal`, `BubbleCoords`).
- `frontend/src/app/globals.css` — Studio `--ed-*` tokens, `.ed-card`, `.ed-field`, `.ed-press`, `.bp-scroll`.
- `frontend/src/lib/api.ts` — Note that `apiFetch` currently hardcodes `"Content-Type": "application/json"`—add an `apiUpload` helper for `FormData` multipart uploads!
- `backend/app/core/storage.py` — Already configured `boto3` S3 client for Neon Object Storage (`bragpage-assets`) + `build_public_object_url()`.
- `backend/app/api/v1/__init__.py`, `backend/app/api/deps.py`, `backend/app/schemas/portfolio.py`, `backend/requirements.txt` — Note `python-multipart` and `httpx` are **already installed**.

---

## 4. Architectural Invariant: Keep Template Components Pure & Export-Ready

Bragpage's locked-in architecture (**Approach 1: Pure Shared Components → Exported React/Vite + Tailwind Repo**) requires that:

- **`frontend/src/components/portfolio/vinit/*` MUST remain 100% pure.** Never import anything from `components/editor/*`, `@tiptap/*`, `@dnd-kit/*`, or backend upload APIs inside `components/portfolio/vinit/*`.
- Instead, introduce a lightweight, optional **`VinitCanvasEditorCallbacks`** (or `editorBridge`) prop on `VinitDeveloperTemplate`:
  - When `editable={true}` (in `Content` mode inside `CanvasEditor`), clicking a link, image slot, or activity trigger invokes the callback with a typed target descriptor + `anchorEl: HTMLElement` (the clicked DOM element).
  - `CanvasEditor` renders the actual floating portal popovers (`InlineLinkPopover`, `InlineImagePopover`, `ActivityConnectPopover`) anchored to `anchorEl`, updates `templateData` through `handleDataChange` (giving free Undo/Redo + `700ms` Neon auto-save + live Right Inspector sync!).
  - When `editable={false}` (in `Preview` mode, future public `/[username]`, and exported GitHub repos):
    - Links behave as real `<a href="..." target="_blank" rel="noopener noreferrer">` links (or anchor scrolls for `#section`).
    - No edit hover badges, no `+ Add` ghosts, and zero editor code are bundled into exported sites.

---

## 5. Feature 1 — Direct On-Canvas Link & Element Editing

### 5.1 Complete Interactive Element Coverage Map

Every single linkable or structured interactive element in Template #1 must be editable right on the canvas in `Content` mode:

| Section | Clickable Canvas Element | Popover / Inline Capabilities |
|---|---|---|
| **Navbar** | Any nav link (`Home`, `About`, `Projects`, `Blogs`) | Edit `label` + `href` (with quick-pick presets `#top`, `#about`, `#projects`, `#blogs`, `#achievements`, `#contact` or custom URL) + Delete link. |
| **Navbar** | Subtle inline `+` button after nav links *(edit mode only)* | Immediately adds a new nav link and opens its popover focused on the label/URL input. |
| **Hero & About** | Any social icon (`X`, `LinkedIn`, `GitHub`, `LeetCode`, `Product Hunt`, `Medium`, `Email`, `Calendar`) | Opens link popover displaying the platform icon + name, URL input (or `mailto:` for email), platform switcher dropdown, `"Open link"` test button, and `"Remove"` button. |
| **Hero & About** | Subtle inline `+` circular ghost button at the end of the social row *(edit mode only)* | Opens a quick platform picker (`GitHub`, `X`, `LinkedIn`, `LeetCode`, `Medium`, `Product Hunt`, `Email`, `Calendar`) + URL input to append a new social icon right on the canvas. |
| **Projects** | `Live ↗` link (and a subtle `+ Live link` ghost pill in edit mode when `liveHref` is empty) | Edit or insert `liveHref`, test link, or clear (`Remove live link`). |
| **Projects** | `GitHub ★ 28` link | Edit `repoHref` AND optional `stars` number input (leave empty to hide star counter). |
| **Projects** | Corner ribbon badge (or subtle `+ Badge` hover pill in edit mode when empty) | Edit ribbon text (e.g., `300+ users`, `Featured`, `Winner`) or clear to hide ribbon. |
| **Projects** | Project stack chips (`Next.js`, `TypeScript`, …) | In edit mode, hovering a chip reveals a tiny `×` to remove, plus a compact `+` chip at the end to type a tech and press `Enter`. |
| **Blogs** | `"Read on Medium ↗"` (or dynamically inferred host label like `"Read article ↗"` / `"Read on Dev.to ↗"`) | Opens link popover to edit `blog.href` + test link. Note: ensure the blog row expands cleanly when clicked so users can always reach the link, OR also show a subtle link icon button in the row header in edit mode so users can edit the blog URL in 1 click without even expanding! |
| **Achievements** | `"Certificate ↗"` link (and a subtle `+ Certificate link` ghost link in edit mode when empty) | Edit/insert `certificateUrl`, test link, or clear. |
| **Tech Stack** | Skill pills (`JavaScript`, `TypeScript`, …) | In edit mode, hovering a pill reveals a subtle `×` to remove, plus a compact `+ Add skill` inline pill input (`Enter` to add) right at the end of the grid. |
| **Contact** | The 4 icon buttons (`Mail`, `Calendar`, `X`, `LinkedIn`) | Clicking each icon in edit mode opens its tailored popover (instead of copying/no-oping): Email address input for `Mail`, Cal.com URL for `Calendar`, X URL for `X`, LinkedIn URL for `LinkedIn`. |
| **Footer** | Any footer social icon + inline `+` ghost button *(edit mode only)* | Identical UX to Hero socials—click any icon to edit URL/platform/remove, or click `+` to add. |

### 5.2 Shared Floating Popover System (`canvas-popover.tsx` & `inline-link-popover.tsx`)

Build a rock-solid reusable floating popover primitive under `frontend/src/components/editor/`:

- **Portal & Viewport Clamping (`canvas-popover.tsx`):**
  - Renders via `createPortal(..., document.body)` so it is never clipped by the artboard container, CSS `transform: scale(...)` zoom, or overflow containers.
  - Computes anchor coordinates from `anchorEl.getBoundingClientRect()` (with flip logic: opens below or above depending on viewport space, and clamps horizontally with `12px` viewport padding so it works cleanly in **Desktop `920px`**, **Tablet `720px`**, and **Mobile `390px`** artboards).
  - Repositions on scroll/resize or closes gracefully if the anchor scrolls out of view.
  - Dismisses on click-outside, `Escape` key (without deselecting the whole canvas unexpectedly), or `Enter` to save & close.
  - Returns keyboard focus back to `anchorEl` on close (`better-accessibility`).
  - Uses subtle `transform-origin` scale + opacity entrance (`150ms` ease-out, `prefers-reduced-motion` safe) and `--ed-surface` / `--ed-border` studio tokens so it looks native in both Workspace Light and Dark modes.
- **Smart URL Normalization & Validation (`inline-link-popover.tsx`):**
  - If user types `x.com/sarthak` or `github.com/sarthak` without protocol, auto-prepend `https://` on save (unless it's an `#anchor` or `mailto:`).
  - Block unsafe protocols (`javascript:`, `data:`, `vbscript:`) with a clear inline error message (`better-writing`).
  - Show subtle visual affordances on the canvas in `Content` mode:
    - Hovering any editable link/icon displays a crisp subtle ring (`--ed-selection` tint) and tooltip hint (e.g., `"Click to edit X link"`).
    - Icons/links whose URL is currently empty show a muted/dashed outline in edit mode so the user immediately sees what still needs a URL.
    - Clicking a link inside a section also selects that section cleanly without triggering drag or navigation (`e.preventDefault(); e.stopPropagation();`).

---

## 6. Feature 2 — Blurred-to-Live Dynamic GitHub Activity Heatmap

### 6.1 Data Model Update (`frontend/src/templates/vinit-developer.ts`)

Extend `VinitTemplateData["activity"]` cleanly (100% backwards-compatible with existing `sec_activity.props.activity` in Neon Postgres—zero DB migrations required):

```ts
export interface ActivityDayCell {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface VinitActivityData {
  githubUsername?: string;
  githubUrl?: string;
  githubTotal: number;
  githubWeeks?: ActivityDayCell[][]; // 52–53 weeks × 7 days real snapshot
  githubSyncedAt?: string; // ISO timestamp
  leetcodeUsername?: string;
  leetcodeUrl?: string;
  leetcodeTotal: number;
  leetcodeWeeks?: ActivityDayCell[][];
  leetcodeSyncedAt?: string;
  yearLabel: string;
}
```

- **Default Preset Behavior (`VINIT_DEVELOPER_PRESET`):**
  - Leave `githubUsername: undefined`, `githubUrl: undefined`, `githubWeeks: undefined` (and same for `leetcode*`) in `VINIT_DEVELOPER_PRESET` so every brand-new portfolio starts in the **blurred "Connect GitHub" state**!
  - `hydrateVinitFromDocument` safely preserves `githubUsername`, `githubUrl`, `githubWeeks`, `githubSyncedAt`, etc. for saved portfolios and falls back gracefully for older drafts.

### 6.2 Backend Live Heatmap Proxy (`backend/app/api/v1/integrations.py`)

Register a new router under `backend/app/api/v1/__init__.py` with prefix `/integrations`:

- **`GET /api/v1/integrations/github-heatmap?profile=<url_or_username>`**
  - Accepts either a full GitHub URL (`https://github.com/octocat`, `github.com/octocat/`) or a raw username (`octocat`, `@octocat`).
  - Extracts and strictly validates the username against `^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$`. Returns `422` for invalid handles.
  - **Fetching Strategy (Real Data, Zero Mandatory API Keys):**
    1. If optional `settings.github_token` (`GITHUB_TOKEN` in `backend/.env`) is configured, query GitHub GraphQL API (`user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } }`) for fastest, highest-rate-limit structured data.
    2. Otherwise (default zero-config path!), fetch GitHub's official public contributions fragment using `httpx.AsyncClient` (with proper `User-Agent` and `10s` timeout):
       `https://github.com/users/{username}/contributions`
       Parse every `<td ... data-date="YYYY-MM-DD" data-level="0..4">` and its matching `<tool-tip for="...">` (extracting the exact contribution count per day, e.g., `"4 contributions on March 12th"` → `4`, `"No contributions..."` → `0`) plus the total contributions heading (`"X contributions in the last year"`).
       Group days into 52–53 weekly columns (Sun–Sat), computing exact month label positions from the real `date` strings!
  - **In-Memory TTL Cache:** Cache normalized responses per lowercased username for `15 minutes` (bounded dict, e.g. max 500 entries) so repeated previews/refreshes are instant and never hit GitHub rate limits.
  - **Error Handling:**
    - `404` (`"GitHub user '{username}' was not found."`) when GitHub returns 404.
    - `502`/`503` (`"Could not load GitHub contributions right now. Please try again."`) on upstream timeout/error.
  - **Response Schema:**
    ```json
    {
      "username": "octocat",
      "profile_url": "https://github.com/octocat",
      "total_contributions": 508,
      "year_label": "Last 12 months",
      "weeks": [
        [{ "date": "2025-12-14", "count": 3, "level": 2 }]
      ],
      "fetched_at": "2026-12-12T16:00:00Z"
    }
    ```
- **Bonus — LeetCode Parity (`GET /api/v1/integrations/leetcode-heatmap?profile=<url_or_username>`):**
  - Accepts `https://leetcode.com/u/{username}`, `https://leetcode.com/{username}`, or raw `{username}`.
  - Queries LeetCode's public GraphQL endpoint (`matchedUser(username: $username) { userCalendar { totalActiveDays submissionCalendar } }`) via `httpx`, maps daily Unix timestamps over the last 52 weeks into the exact same `weeks` + `total_contributions` schema (computing quartile levels `0..4`).
  - Keeps the `github / leetcode` tab toggle in `VinitActivitySection` genuinely functional for both tabs!

### 6.3 On-Canvas Blurred State & Reveal UX (`sections.tsx` + `canvas-editor.tsx`)

1. **Unconnected State (`!hasConnectedProfile` for active tab):**
   - Render the underlying 52-week deterministic preview grid with `blur-[5px] opacity-55 pointer-events-none select-none` inside a relative container (exact same height & aspect ratio as the real grid → **zero layout shift**!).
   - Overlay a centered, crisp translucent card directly over the blurred heatmap:
     - Platform icon (`GitHubIcon` or `LeetCodeIcon`) + clear heading (`"Connect your GitHub"` / `"Connect your LeetCode"`).
     - Compact inline form right inside the overlay (in `Content` edit mode):
       - Text input: placeholder `"github.com/username or @handle"`
       - Primary CTA button: `"Load Heatmap"` (shows spinner while fetching, inline error message if username not found).
     - In `Preview` mode when still unconnected: show a clean, non-form dimmed placeholder message (`"Connect GitHub in Edit mode to show live contributions"`) instead of an interactive input.
2. **Connected State (`hasConnectedProfile`):**
   - Smoothly transition from blurred → sharp (`transition-[filter,opacity] duration-300 ease-out`) displaying the user's **real `weeks` grid**, real dynamic **month labels** derived from actual dates, real **hover tooltip** showing exact date & count (e.g., `7 contributions · Mar 14, 2026`), and real total count.
   - Next to `# activity` (or beside `github / leetcode` in edit mode), show a subtle clickable `@username` pill:
     - Clicking it opens a compact popover allowing the user to **change GitHub link**, **Refresh data** (`RefreshCw` icon with live re-fetch), or **Disconnect** (reverts back to blurred state).
   - **Smart Convenience:** When a user connects their GitHub profile in the Activity section, if their Hero/Footer GitHub social link is still the default preset (`Vinit1936`) or empty, offer a 1-click `"Also update GitHub social link"` checkbox (default checked) or subtle toast/hint so everything stays consistent.
   - **Sync with Right Inspector (`inspector-panel.tsx`):** Upgrade the Activity inspector panel from static numeric inputs to show the connected GitHub/LeetCode URL input, `Sync Now` button, last-synced timestamp, and `Disconnect` button.

---

## 7. Feature 3 — Direct On-Canvas Image Uploads (Neon Object Storage + URL)

### 7.1 Backend Media Upload API (`backend/app/api/v1/uploads.py`)

Wire up the existing **Neon Object Storage (`bragpage-assets`)** client in `backend/app/core/storage.py` and register the router at `/api/v1/uploads`:

- **`POST /api/v1/uploads/image`** (authenticated via `Depends(get_current_user)`):
  - Accepts `multipart/form-data`:
    - `file: UploadFile`
    - `scope: Literal["avatar", "project", "general"] = Form("general")`
  - **Strict Security & Validation:**
    - Enforce max file size **5 MB** (`5 * 1024 * 1024` bytes) by reading bounded bytes (`await file.read(MAX_BYTES + 1)`); return `413 Payload Too Large` if exceeded.
    - Verify **both** MIME type and **actual file magic bytes** (header signature check — no heavy image library required, or lightweight magic-byte inspection):
      - Allowed: `image/jpeg` (`\xff\xd8\xff`), `image/png` (`\x89PNG\r\n\x1a\n`), `image/webp` (`RIFF....WEBP`), `image/gif` (`GIF87a` / `GIF89a`), `image/avif` (`ftypavif` / `ftypavis`).
      - **Explicitly reject `image/svg+xml` and HTML/script payloads** (`415 Unsupported Media Type`) to prevent stored XSS on public bucket URLs!
    - Generate safe, non-guessable S3 object key:
      `users/{current_user.id}/{scope}/{uuid4().hex}.{ext}`
    - Upload asynchronously via `await asyncio.to_thread(...)` wrapping `client.put_object(...)` so `boto3` never blocks FastAPI's event loop:
      - `Bucket=settings.s3_bucket_name`
      - `Key=key`
      - `Body=data`
      - `ContentType=validated_mime`
      - `CacheControl="public, max-age=31536000, immutable"`
    - Return `201 Created`:
      ```json
      {
        "url": "https://.../users/{user_id}/{scope}/{uuid}.{ext}",
        "key": "users/{user_id}/{scope}/{uuid}.{ext}",
        "content_type": "image/webp",
        "size_bytes": 184220
      }
      ```
- **Frontend Upload Helper (`frontend/src/lib/api.ts` & `frontend/src/lib/uploads.ts`):**
  - Add `apiUpload<T>(path: string, formData: FormData): Promise<T>` in `frontend/src/lib/api.ts` that uses `credentials: "include"` and does **NOT** set `"Content-Type": "application/json"` (letting the browser set the proper `multipart/form-data; boundary=...` header automatically).
  - Create `frontend/src/lib/uploads.ts` exposing `uploadImage(file: File, scope: "avatar" | "project" | "general")`, including client-side pre-validation (type + ≤ 5 MB) for instant error feedback before hitting the network.
  - Also handle `/editor/preview` mode gracefully: if the user is on unauthenticated/preview demo mode or upload returns `401`, clearly inform them to sign in or paste an image URL instead of failing silently.

### 7.2 Reusable On-Canvas Image Picker Popover (`inline-image-popover.tsx`)

Make **every image slot** in the template directly clickable in `Content` edit mode:

1. **Hero Squircle Avatar (`VinitHeroSection`):**
   - Hovering the tilted squircle avatar in edit mode reveals a clean dark translucent overlay with a camera/image icon (`Camera` / `ImagePlus`) and label (`"Change"`).
   - Clicking opens `InlineImagePopover` anchored to the avatar with:
     - **Segmented tabs:** `Upload` | `Image Link`
     - **`Upload` tab:** Drag-and-drop + click-to-browse zone (`PNG, JPG, WebP, GIF · max 5 MB`) with live upload spinner & instant preview on completion.
     - **`Image Link` tab:** URL input (`https://...`) with `"Apply"` button and error feedback if invalid or image fails to load.
     - **Avatar-specific controls:**
       - Editable **Fallback Initials** input (max 3 chars) right inside the popover (or keep clicking initials seamless!).
       - `"Remove photo"` button when `hero.avatarUrl` is set (cleanly restores initials).
2. **Project Cover Image (`VinitProjectsSection`):**
   - Hovering the `16:10` project cover area in edit mode shows a sleek centered pill overlay (`"Upload or link cover"` with `ImagePlus` icon — while keeping the corner ribbon badge independently clickable!).
   - Clicking opens `InlineImagePopover` anchored to the cover card with:
     - **`Upload` tab:** Drag-and-drop / file picker → uploads with `scope="project"` to Neon Object Storage (`bragpage-assets`) and sets `project.imageSrc`.
     - **`Image Link` tab:** Paste any `https://...` image URL → sets `project.imageSrc`.
     - **Cover-specific controls:**
       - **Gradient Swatches** (`Indigo`, `Emerald`, `Amber`, `Rose`, `Slate`, `Sky`) so users can switch gradient covers right on the canvas without opening the sidebar.
       - `"Remove image"` button when `project.imageSrc` is set (reverts smoothly to the gradient mockup).
   - **Broken Image Resilience:** If a pasted external image URL fails to load (`onError`), gracefully fall back to the gradient/initials placeholder and show a subtle `"Image failed to load"` indicator in edit mode rather than a broken browser icon.
3. **Sync with Right Inspector (`inspector-panel.tsx`):**
   - Add a compact `"Upload"` button (triggering the same `uploadImage` helper) alongside the URL input for both **Hero Avatar** and **Project Cover** in `inspector-panel.tsx` so uploading works identically from both the canvas and the inspector.

---

## 8. Suggested File Structure & Modularity

Keep new code clean, cohesive, and strictly respecting the pure-template boundary:

### Backend (`backend/app/`)
- `api/v1/uploads.py` — `POST /api/v1/uploads/image` (Neon Object Storage upload with magic-byte & size validation).
- `api/v1/integrations.py` — `GET /api/v1/integrations/github-heatmap` & `GET /api/v1/integrations/leetcode-heatmap` with TTL cache and URL/handle normalization.
- `api/v1/__init__.py` — Mount `uploads_router` (`/uploads`) and `integrations_router` (`/integrations`).
- `core/config.py` — Add optional `github_token: str = ""` setting.
- `tests/test_uploads.py` — Unit/integration tests for valid image upload, oversized rejection (`413`), SVG/non-image rejection (`415`), and auth enforcement (`401`).
- `tests/test_integrations.py` — Tests for URL/handle parsing, HTML/JSON heatmap parsing, invalid username (`422`), and mocked upstream `404` / `503`.

### Frontend (`frontend/src/`)
- `lib/api.ts` — Add `apiUpload` helper for `FormData`.
- `lib/uploads.ts` — Typed `uploadImage(file, scope)` client + client-side validation.
- `lib/integrations.ts` — Typed `fetchGitHubHeatmap(profile)` & `fetchLeetCodeHeatmap(profile)` clients.
- `templates/vinit-developer.ts` — Extended `VinitActivityData` (`ActivityDayCell`, username/url/weeks/syncedAt), default preset starting unconnected (`blurred`), backwards-compatible serialize/hydrate.
- `components/portfolio/vinit/vinit-template.tsx` & `sections.tsx` — Pure optional `editorBridge` callbacks for links, images, chips, and activity connect/manage; blurred-to-live heatmap UI; zero editor imports!
- `components/editor/canvas-popover.tsx` — Reusable viewport-clamped portal popover with focus management, `Escape`/outside-click dismissal, and smooth scale-from-origin animation.
- `components/editor/inline-link-popover.tsx` — Universal on-canvas link editor (URL normalization, platform picker, label/stars/badge variants, test link, delete).
- `components/editor/inline-image-popover.tsx` — Universal on-canvas image uploader (drag-and-drop computer upload to Neon Object Storage + Image URL tab + clear/initials/gradient controls).
- `components/editor/activity-connect-popover.tsx` — Popover to edit/refresh/disconnect an already-connected GitHub or LeetCode profile from the heatmap header.
- `components/editor/canvas-editor.tsx` — Wires `editorBridge` state to open the active popover, passes live callbacks to `VinitDeveloperTemplate`, and routes all mutations through `handleDataChange` (Undo/Redo + auto-save).
- `components/editor/inspector-panel.tsx` — Synced upload buttons for Avatar & Project Covers + live GitHub/LeetCode sync controls in the Activity panel.

---

## 9. Acceptance & Verification Checklist

Before finishing, verify every single item below end-to-end:

### Backend Verification
1. Run `cd backend && .venv/bin/pytest` — all existing tests (`test_health.py`, `test_auth.py`, `test_portfolios.py`) AND new tests (`test_uploads.py`, `test_integrations.py`) pass.
2. Verify live upload round-trip against Neon Object Storage (`bragpage-assets`): upload a real PNG/JPEG → returned `url` responds `HTTP 200` publicly in the browser.
3. Verify `GET /api/v1/integrations/github-heatmap?profile=https://github.com/torvalds` (and a regular user like `Vinit1936`) returns real 52-week contribution data with accurate `total_contributions` and `level` values `0..4`.
4. Verify rejecting an `.svg` file or `> 5 MB` file returns `415` / `413` cleanly.

### Frontend & UX Verification
5. **Lint & Build:** `cd frontend && npm run lint` (0 errors/warnings) and `npm run build` pass cleanly.
6. **Pure Template Boundary Check:** Confirm `frontend/src/components/portfolio/vinit/*` has **zero** imports from `components/editor/*`, `@tiptap/*`, `@dnd-kit/*`, or `lib/uploads.ts`.
7. **On-Canvas Link Editing:**
   - Click the `X` icon in Hero, edit URL, press `Enter` → updates immediately, reflects in Right Inspector, auto-saves (`Saved`), persists after page reload.
   - Test clicking & editing: Navbar links (+ adding a nav link), Hero socials (+ adding/removing a social), Project `Live` link, Project `GitHub`/stars, Project badge & stack chips, Blog link, Achievement certificate link, all 4 Contact icons (`Mail`, `Calendar`, `X`, `LinkedIn`), and Footer socials.
   - Switch to `Preview` mode → verify zero edit hover rings, zero `+` buttons, and clicking links works as real external/anchor links.
8. **GitHub Heatmap Flow:**
   - Open a newly created portfolio → verify the Activity Heatmap is **blurred out** with the `"Connect your GitHub"` card overlaid cleanly (no layout shift).
   - Enter a full GitHub URL (`https://github.com/<username>`) OR bare username → clicks `"Load Heatmap"` → heatmap smoothly unblurs and renders real contribution squares, real hover dates/counts, and real total.
   - Reload the page → real heatmap renders immediately from saved `draft_content` without flashing back to blurred.
   - Click the `@username` pill → test **Refresh**, **Change handle**, and **Disconnect** (returns to blurred state).
9. **On-Canvas Image Upload Flow:**
   - Click the Hero squircle avatar → upload a local image from disk (and test drag-and-drop) → uploads to Neon Object Storage and displays immediately; also test pasting an external URL and clicking `"Remove photo"` back to initials.
   - Click a Project cover → upload a local screenshot → renders crisp `object-cover` inside `16:10` frame; test switching gradient swatches and removing the image.
10. **Responsive, Theme & Accessibility Audit:**
    - Test popovers and the blurred heatmap overlay across **Desktop (`920px`)**, **Tablet (`720px`)**, and **Mobile (`390px`)** artboards — verify zero horizontal clipping or overflow.
    - Test in both **Workspace Light/Dark** and **Portfolio Light/Dark** modes.
    - Test keyboard flow: `Tab` to an icon/image → `Enter` opens popover with focus on the input → `Escape` closes popover and returns focus to trigger.
