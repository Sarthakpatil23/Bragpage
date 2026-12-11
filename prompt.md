# Bragpage — Figma-Style Template Editor & Gallery Redesign Prompt

Use this prompt to redesign and implement Bragpage's **Template Editing Page (`/editor/[id]`)** and upgrade the **Templates Gallery (`/dashboard/templates`)** using the chosen **Slim Collapsible Figma 3-Pane Studio + Wireframe/Content Mode Toggle** architecture.

---

## 1. Objective & Design Vision

Redesign the Bragpage template editor (`/editor/[id]`) so that it feels **cohesive with Bragpage's brand, visually calm, substantial yet effortless—just like editing a clean wireframe in Figma**.

### Problems in the Current Implementation to Fix
1. **Stacked chrome overload:** `/editor/[id]` currently stacks 3 separate top bars (primary bar + viewport bar + permanent full-width Google Docs formatting ribbon) plus a 4th floating bottom dock, with duplicated controls (`Edit/Preview` and `Zoom`).
2. **Disconnected visual theme:** The editor hardcodes generic flat dark-gray (`#1e1e22`, `#161619`, `#1b1b1f`, `#5b51eb`), completely ignoring Bragpage's Tally/Notion editorial Light & Dark design tokens in `frontend/src/app/globals.css`.
3. **Noisy decorative wireframes with no real control:** Always-on dashed purple borders, monospace pills, and 4 non-functional corner "resize" handles clutter the canvas, while users still cannot reorder sections, hide sections, or edit structured data (Projects, Blogs, Achievements, Tech Stack, Socials, Contact, Navbar).
4. **Hollow canvas & weak gallery previews:** Without a left layers rail or contextual right inspector, the workspace feels empty ("light") and under-powered. Meanwhile, `/dashboard/templates` displays abstract colored boxes instead of authentic wireframe/template thumbnails.

---

## 2. Read These Files First (Codebase Context)

Before making any edits, inspect these existing files to stay aligned with types, APIs, tokens, and conventions:
- `PROGRESS.md` & `IDEA.md` — Product vision, architecture decisions, and roadmap.
- `frontend/package.json` — Note that `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@tiptap/react` (v3), `zustand`, `zundo`, `lucide-react`, and `zod` are **already installed**. Do not add unnecessary dependencies.
- `frontend/src/app/globals.css` — Global `light-dark()` tokens, `.bp-btn-*` tactile button classes, `.t-tabs` sliding tabs, and `.vp-richtext` styles.
- `frontend/src/components/editor/canvas-editor.tsx` — Current canvas editor.
- `frontend/src/components/editor/rich-text-editor.tsx` — Current Tiptap About editor and `GoogleDocsToolbar`.
- `frontend/src/app/editor/[id]/page.tsx` — Route wrapper & Suspense fallback.
- `frontend/src/components/portfolio/vinit/vinit-template.tsx`, `sections.tsx`, `inline-text.tsx` — Pure export-ready Template #1 components.
- `frontend/src/templates/vinit-developer.ts` — `VinitTemplateData`, `VINIT_DEVELOPER_PRESET`, `serializeVinitToDocument`, `hydrateVinitFromDocument`.
- `frontend/src/components/dashboard/templates-view.tsx` — Current templates gallery.
- `backend/app/schemas/portfolio.py` — Backend `PortfolioDocument` Pydantic schema (keep serialization 100% compatible without breaking existing saved drafts).

---

## 3. Core Architecture: Slim Collapsible Figma 3-Pane + Wireframe/Content Toggle

```text
+---------------------------------------------------------------------------------+
| <- [Editable Title] (Saved) | [Wireframe | Content | Preview] [D|T|M] | T P Sh  |
+----------------+---------------------------------------------+------------------+
| SECTIONS  [◧]  |                                             | [◨] INSPECTOR    |
| :: Navbar   👁 |             +-------------------+           | Selected section |
| :: About    👁 |             |                   |           | 3–5 clean fields |
| :: Activity 👁 |             |   Studio Canvas   |           | tailored ONLY to |
| :: Projects 👁 |             |   (Wireframe or   |           | what's selected  |
| :: Blogs    👁 |             |    Live Content)  |           |                  |
| :: Achieve  👁 |             |                   |           |                  |
| :: Stack    👁 |             +-------------------+           |                  |
| :: Contact  👁 |                                             |                  |
| :: Footer   👁 |          [ -  100%  + | Fit ]               |                  |
+----------------+---------------------------------------------+------------------+
```

### 3.1 Unified Visual System (`globals.css`)
- Define semantic editor tokens in `frontend/src/app/globals.css` using CSS `light-dark()` so the editor matches Bragpage's Light & Dark mode seamlessly:
  - `--ed-bar-bg`: `light-dark(#fbfbfa, #141417)`
  - `--ed-panel-bg`: `light-dark(#f8f8f7, #16161a)`
  - `--ed-canvas-bg`: `light-dark(#f1f1ef, #1d1d22)`
  - `--ed-canvas-dot`: `light-dark(rgba(55, 53, 47, 0.14), rgba(255, 255, 255, 0.08))`
  - `--ed-surface`: `light-dark(#ffffff, #222228)`
  - `--ed-input-bg`: `light-dark(#f4f4f2, #18181d)`
  - `--ed-border`: `light-dark(rgba(55, 53, 47, 0.11), rgba(255, 255, 255, 0.09))`
  - `--ed-selection`: `var(--color-cta-solid)` (`#4338ca`, or `#6366f1` in dark mode for crisp legibility)
- Clearly distinguish **two themes**:
  1. **Workspace UI Theme** (Bragpage editor chrome — controlled via `ThemeToggle`, follows user's global preference).
  2. **Portfolio Theme** (the user's actual portfolio artboard `data.mode`: Light vs Dark — clearly labeled e.g. `Site: Dark` / `Site: Light`).
- Update the Suspense fallback in `frontend/src/app/editor/[id]/page.tsx` to use `var(--ed-canvas-bg)` and `var(--color-text-muted)` instead of hardcoded `#1e1e22`.

---

### 3.2 Zone A — Single Slim `44px` Top Bar (`editor-topbar.tsx`)
Replace all 3 stacked top bars with **one clean `44px` (`h-11`) bar** with subtle hairline bottom border:
- **Left group:**
  - Back button (`ArrowLeft`) to `/dashboard`.
  - Left-rail collapse toggle (`PanelLeft`).
  - **Inline-editable Portfolio Title** (click to edit, saves on blur / `Enter` via `PATCH /api/v1/portfolios/{id}`).
  - Compact **Live Save Status** pill/dot (`Saving…`, `Saved`, `Save failed`, or `Preview` when on `/editor/preview`).
  - Undo / Redo icon buttons (`Undo2`, `Redo2`) bound to canvas history (`Cmd/Ctrl+Z`, `Cmd/Ctrl+Shift+Z`).
- **Center group:**
  - **3-way Mode Segmented Control:** `Wireframe` | `Content` | `Preview` (clean pill group matching Bragpage's sliding tab polish).
  - Compact **Viewport Switcher** (`Desktop 920px` / `Tablet 720px` / `Mobile 390px`) — shown in `Content` and `Preview` modes.
- **Right group:**
  - **Portfolio Theme toggle** (switches `templateData.mode` between `dark` and `light`, with tooltip `"Portfolio theme: Dark/Light"`).
  - Global **Workspace ThemeToggle** (reusing `@/components/landing/theme-toggle`).
  - Right-inspector collapse toggle (`PanelRight`).
  - `Publish` button (clean secondary pill with subtle `"Soon"` tooltip until publishing milestone).
  - `Share` primary button (using Bragpage's Indigo CTA styling, copies `https://bragpage.dev/{slug}` with `Copied` feedback).

---

### 3.3 Zone B — Collapsible Left Sections / Layers Rail (`layers-panel.tsx`)
- Fixed `220px` docked left panel on desktop (`lg+`), collapsible via top bar toggle or `Cmd/Ctrl + \` (and opens as a slide-over drawer on mobile/tablet).
- Header: `SECTIONS` label + count of visible sections (`9/9`).
- **Sortable Section List** powered by `@dnd-kit/core` + `@dnd-kit/sortable` + `KeyboardSensor`:
  - Lists every section in its current `sectionOrder` (`Navbar`, `Hero & About`, `Activity`, `Projects`, `Blogs`, `Achievements`, `Tech Stack`, `Contact`, `Footer`).
  - Each row includes:
    - Drag handle (`GripVertical`) — smooth drag-to-reorder middle sections (`navbar` stays pinned at top and `footer` at bottom, or allow full reordering with clear lock icons on `navbar`/`footer`).
    - Section icon + clean human label (e.g., `Hero & About`, `Activity`, `Projects` with small item-count badge like `2` or `3`).
    - Visibility toggle button (`Eye` / `EyeOff`) on hover or when hidden. Hidden rows render subtly muted with strikethrough/dimmed label.
  - Clicking a layer row:
    - Selects that section (`selectedSectionId`).
    - Smooth-scrolls the center canvas to that section (`scrollIntoView({ behavior: "smooth", block: "center" })`).
    - Automatically ensures the right inspector shows that section's properties.
- **Footer of Left Rail:**
  - Portfolio URL chip (`bragpage.dev/{slug}`) + quick `"Page Settings"` row (deselects section so right inspector shows global portfolio settings).

---

### 3.4 Zone C — Center Studio Canvas (`canvas-editor.tsx` & `wireframe-view.tsx`)
Renders inside a clean dot-grid studio surface (`bg-[var(--ed-canvas-bg)]` with subtle `radial-gradient` dot pattern) with generous padding and a **single minimal floating bottom zoom pill** (`-`, `100%`, `+`, `Reset` — remove duplicated `Edit`/`Preview`/`Wireframe` buttons from the bottom dock).

#### Mode 1: `Content` Mode (Default Live Visual Editing)
- Renders the live `VinitDeveloperTemplate` artboard at `920px` / `720px` / `390px` with CSS Container Queries intact.
- **Zero always-on dashed borders and zero fake resize corner handles.**
- **Hover state:** Subtle `1px` hairline ring (`var(--ed-selection)` at ~45% opacity) + tiny top-left label tag (`Projects`).
- **Selected state:** Crisp `1.5px` solid ring (`var(--ed-selection)`) + compact **floating top-right micro-toolbar** anchored to the section frame:
  - Section name badge (left)
  - `Move Up` (`ArrowUp`), `Move Down` (`ArrowDown`), `Hide` (`EyeOff`), and `Inspect` (`SlidersHorizontal`, opens right panel if collapsed) (right).
- **Direct Inline Editing:**
  - Clicking text (`InlineText` or `AboutRichTextEditor`) focuses directly for typing without losing caret position.
  - Clicking any section selects it and updates the right inspector immediately.
  - Clicking the canvas backdrop outside the artboard deselects the section (showing global Portfolio Settings in the inspector).

#### Mode 2: `Wireframe` Mode (True Figma Blueprint Schematic — `wireframe-view.tsx`)
- Replaces the live portfolio render with a **crisp, monochrome low-fi Figma wireframe canvas** (centered `760px` artboard card on the dot-grid) so users can architect structure without styling distraction:
  - Every section renders as a clean **schematic wireframe block** (e.g., skeleton layout preview inside the block: nav bar pills for `Navbar`, avatar square + headline bars for `Hero & About`, mini heatmap grid for `Activity`, 2-column card wireframe for `Projects`, stacked rows for `Blogs`, vertical timeline dots for `Achievements`, pill chips for `Tech Stack`, form box for `Contact`).
  - Supports **direct drag-and-drop reordering** via `@dnd-kit/sortable` right on the canvas.
  - Each wireframe block has inline quick controls: drag handle, visibility toggle (`Eye`/`EyeOff`), item count pill (`2 cards`, `3 posts`, `12 skills`), and a quick `"Edit content"` button that selects the section and switches to `Content` mode.
  - Hidden sections appear collapsed at the bottom (or dimmed with a 1-click `Restore` button) so users never lose work.

#### Mode 3: `Preview` Mode
- Clean, zero-chrome preview of the actual portfolio.
- Auto-hides both side panels while active (restoring their previous open/collapsed state when switching back to `Content` or `Wireframe`).
- No hover rings, no inline `contentEditable` fields, fully interactive accordions/tabs/theme toggle.

---

### 3.5 Floating Tiptap Selection Bubble Menu (`rich-text-editor.tsx`)
- **Remove the permanent top `GoogleDocsToolbar` completely.**
- Implement a sleek **floating Bubble Menu** inside `AboutRichTextEditor` that appears **only when the user highlights text** (or clicks an inline formatting trigger on focus) inside the About bio:
  - Uses Tiptap v3's selection state (`useEditorState` + selection bounding rect positioned safely inside the editor container, OR `@tiptap/react/menus` `BubbleMenu` if cleanly compatible with React 19 — verify zero SSR/hydration issues).
  - Compact single-row dark/surface floating pill with crisp shadow and `1px` border:
    - Block style dropdown (`P`, `H2`, `H3`, `Quote`)
    - `Bold`, `Italic`, `Underline`, `Strike`, `Code`
    - `Text Color` swatch popover & `Highlight` swatch popover
    - `Link` URL inline input popover
    - `Bullet List` / `Ordered List`
    - `Clear Formatting`
  - Must clamp horizontally so it never clips off-screen in `390px` Mobile viewport mode.

---

### 3.6 Zone D — Collapsible Contextual Right Inspector (`inspector-panel.tsx`)
- Fixed `264px`–`280px` docked right panel on desktop (`lg+`), collapsible via top bar toggle or `Cmd/Ctrl + \`.
- Clean typography, compact inputs matching `globals.css` tokens, zero CSS bloat. Only shows controls relevant to the **currently selected section**:

1. **No section selected (`Page Settings`):**
   - Portfolio Title input
   - Public URL preview (`bragpage.dev/{slug}`) + copy button
   - Portfolio Theme segmented toggle (`Dark` / `Light`)
   - Visible sections summary + `"Reset section order"` action
2. **`navbar` (`Navigation`):**
   - Editable list of nav links (Label + `#anchor` or URL), `+ Add link`, remove link.
3. **`about` (`Hero & About`):**
   - Greeting, First Name, Full Name inputs (synced live with canvas `InlineText`)
   - Avatar: Image URL input (ready for future Neon Object Storage upload button) + Avatar Initials fallback (max 3 chars)
   - Social Links editor: list of existing socials (platform selector, label, URL, delete) + `+ Add social link`
4. **`github` (`Activity Heatmap`):**
   - GitHub Contributions count, LeetCode Submissions count, Year Label (plus helper note that live handle sync is coming next).
5. **`projects` (`Projects`):**
   - `+ Add Project` button at top.
   - Collapsible/accordion list of project cards (with reorder up/down and delete):
     - Title, Description, Live URL, GitHub Repo URL, Star count
     - Optional Ribbon Badge text (e.g., `Featured`, `Winner`)
     - Cover Image URL + Gradient fallback (`accentFrom` / `accentTo` color swatches)
     - Tech Stack chips for that project (comma/Enter to add, click `×` to remove)
6. **`blogs` (`Blogs & Writing`):**
   - `+ Add Post` button + editable cards (Title, Summary/Description, Read Time e.g. `5 min read`, Article URL, Delete).
7. **`achievements` (`Achievements & Experience`):**
   - `+ Add Entry` button + editable entries (Award/Role, Title/Org, Location, Year, Description, Certificate/Link URL, Delete).
8. **`tech-stack` (`Tech Stack`):**
   - Quick-add input (`Type a skill and press Enter…`) + removable pill list of all skills.
9. **`contact` (`Contact`):**
   - Email address, Cal.com booking URL, X/Twitter URL, LinkedIn URL.
10. **`footer` (`Footer`):**
    - Credit Name, Location text, Visitor Counter label, Footer Social links toggle/editor.

---

## 4. Data Model & Persistence Contract

Keep full backwards compatibility with `backend/app/schemas/portfolio.py` (`SectionType = Literal["hero", "about", "projects", "experience", "contact"]` and `props: dict[str, Any]`):

1. In `frontend/src/templates/vinit-developer.ts`:
   - Add `DEFAULT_SECTION_ORDER: VinitSectionId[]` (`["navbar", "about", "github", "projects", "blogs", "achievements", "tech-stack", "contact", "footer"]`).
   - Add optional fields to `VinitTemplateData`:
     ```ts
     sectionOrder: VinitSectionId[];
     hiddenSections: VinitSectionId[];
     ```
   - Update `VINIT_DEVELOPER_PRESET` with defaults (`sectionOrder: [...DEFAULT_SECTION_ORDER]`, `hiddenSections: []`).
   - In `serializeVinitToDocument(...)`: store `layout: { sectionOrder: data.sectionOrder, hiddenSections: data.hiddenSections }` inside `sec_hero.props` so `PortfolioDocument` passes backend Pydantic validation with zero schema migrations.
   - In `hydrateVinitFromDocument(...)`: read `sec_hero.props.layout` safely, reconciling any missing section IDs with `DEFAULT_SECTION_ORDER` so older saved drafts hydrate cleanly without crashing or dropping sections.
2. In `frontend/src/components/portfolio/vinit/vinit-template.tsx`:
   - Render sections dynamically in `data.sectionOrder` order, skipping any ID present in `data.hiddenSections`.
   - Keep `components/portfolio/vinit/*` **100% pure & export-ready** (zero imports from `@dnd-kit`, `@tiptap`, or `components/editor/*`).
   - Attach `data-section-id={meta.id}` on each wrapped section so the Layers rail can smooth-scroll cleanly to any section.
3. **Auto-save & History:**
   - Preserve the existing `700ms` debounced auto-save to `PATCH /api/v1/portfolios/{id}` (`draft_content` and `title`).
   - Add clean Undo/Redo history (e.g., max 40 snapshots in state or `zustand` + `zundo`) for structural & inspector edits, wired to `Cmd/Ctrl+Z` and `Cmd/Ctrl+Shift+Z` (only when not focused inside an `<input>`, `<textarea>`, or Tiptap/contentEditable, so native text undo still works naturally).

---

## 5. Templates Gallery Polish (`/dashboard/templates`)

Update `frontend/src/components/dashboard/templates-view.tsx`:
- Replace the abstract gradient rectangles on template cards with **crisp miniature visual previews**:
  - For **`Minimal Developer` (Ready):** Render a realistic miniature wireframe/UI preview card reflecting its actual layout (top nav links, squircle avatar + `"Hey, I'm..."`, mini green contribution heatmap strip, 2-column project cards).
  - For upcoming templates (**`Editorial Studio`**, **`Campus & Fresher`**, **`Executive Minimal`**): Render distinct, clean architectural miniature wireframes showing each template's unique layout rhythm (e.g., gallery grid for Editorial Studio, education + hackathon blocks for Campus & Fresher, crisp serif bio + career timeline for Executive Minimal) rather than identical icon boxes.
- Keep the gallery fully responsive and aligned with `my-portfolios-view.tsx` tokens.

---

## 6. Keyboard Shortcuts, Responsiveness & Accessibility

- `Cmd/Ctrl + \`: Toggle both side panels (Figma Focus Mode).
- `1` / `2` / `3` (when not editing text): Switch `Wireframe` / `Content` / `Preview`.
- `Escape`: Deselect section / close open popovers.
- `Cmd/Ctrl + Z` / `Cmd/Ctrl + Shift + Z`: Undo / Redo portfolio state.
- **Responsive behavior:** Below `1024px` (`< lg`), both the Left Sections rail and Right Inspector collapse by default and open as clean overlay drawers with backdrop dismissal so the canvas never gets squished.
- **Accessibility:**
  - Proper `aria-label`, `aria-pressed`, `role="tablist"` / `aria-selected` on mode switchers.
  - `@dnd-kit` `KeyboardSensor` + `PointerSensor` with `activationConstraint: { distance: 5 }` so clicks never accidentally trigger drags.
  - Respect `prefers-reduced-motion: reduce`.

---

## 7. Suggested Component File Structure

Keep the codebase clean and modular under `frontend/src/components/editor/`:
- `canvas-editor.tsx` — Top-level state, data hydration, history, debounced auto-save, keyboard shortcuts, and 3-pane layout shell.
- `editor-topbar.tsx` — Single `44px` Figma-style top chrome bar.
- `layers-panel.tsx` — Collapsible left `@dnd-kit` sortable Sections rail.
- `inspector-panel.tsx` — Collapsible right contextual property inspector for all 9 sections + Page Settings.
- `wireframe-view.tsx` — Low-fi Figma blueprint schematic view with `@dnd-kit` reordering and quick actions.
- `rich-text-editor.tsx` — `AboutRichTextEditor` with floating selection Bubble Menu (removing `GoogleDocsToolbar`).

---

## 8. Acceptance & Verification Checklist

Before finishing, verify all of the following:
1. **Lint & Build:** `cd frontend && npm run lint` (0 errors/warnings) and `npm run build` pass cleanly.
2. **Theme Cohesion:** Test `/editor/preview` and `/editor/[id]` in both **Workspace Light Mode** and **Workspace Dark Mode**, AND toggle **Portfolio Light/Dark Mode** independently — ensure contrast is crisp everywhere.
3. **Wireframe ↔ Content ↔ Preview:**
   - Reordering sections in either the Left Rail or `Wireframe` mode immediately updates `Content` and `Preview` order.
   - Hiding a section removes it from `Content` and `Preview` and can be restored with 1 click.
   - Switching to `Preview` hides chrome cleanly and restores panel states on exit.
4. **Full Section Editing + Persistence:**
   - Inline text edits (Hero, Projects, Blogs, Achievements, Footer) and right-inspector edits (adding/deleting a project, editing URLs, adding tech stack pills, editing contact links, reordering/hiding sections) all auto-save (`Saved` indicator) and persist cleanly across a full page reload.
   - Highlighting text in About shows the floating Bubble Menu (including in `390px` Mobile view without clipping) and applies formatting cleanly.
5. **Responsive Check:** Verify Desktop (`920px`), Tablet (`720px`), and Mobile (`390px`) artboards and narrow browser widths (`< 1024px`) have no broken layouts or horizontal overflow.
6. **Templates Gallery:** Verify `/dashboard/templates` cards display crisp miniature previews in both Light and Dark mode, and clicking `Preview` / `Use template` flows smoothly into the redesigned editor.
