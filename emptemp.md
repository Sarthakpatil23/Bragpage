# Bragpage — Empty Template / Build-from-Scratch Architecture & Ideation (`emptemp.md`)

> **Status:** Ideation & Architecture Blueprint (Living Document)  
> **Scope:** Path B from [IDEA.md](./IDEA.md) — guided section selection, architecture blueprint generation, and Figma-like empty canvas customization inside Bragpage's unified Studio Editor.

---

## 1. Product Vision & The Core Layout Contract

Bragpage's **Empty Template (Build from Scratch)** flow bridges the gap between rigid pre-filled templates (Path A) and overwhelming blank-canvas builders.

### The Strict Centered-Column Contract
Every empty template and custom portfolio in Bragpage **strictly follows a single centered-column layout**:

```text
┌──────────────┬────────────────────────────────────────┬──────────────┐
│              │              Navigation                │              │
│              ├────────────────────────────────────────┤              │
│   Blank or   │           Hero / About Slot            │   Blank or   │
│   Ambient    ├────────────────────────────────────────┤   Ambient    │
│    Margin    │            Section Slot 2              │    Margin    │
│   (Left)     ├────────────────────────────────────────┤   (Right)    │
│              │            Section Slot 3              │              │
│              ├────────────────────────────────────────┤              │
│              │          Contact / Footer / Dock       │              │
└──────────────┴────────────────────────────────────────┴──────────────┘
                 ◄──────── Centered Column (~680–760px) ────────►
```

### Visual Archetypes (Reference Benchmarks)
All three target visual styles fit cleanly inside this single-column contract without needing 2D freeform canvas math:

| Archetype | Margin & Column Framing | Navigation Style | Content Rhythm |
|---|---|---|---|
| **1. Open Minimal** *(Vinit-style)* | Blank open margins, no vertical rails | Flush minimal top navbar | Proof-first (Intro → Activity Heatmap → Projects → Extras) |
| **2. Clean Career** *(Vedant-style)* | Blank open margins, clean horizontal rules | Floating centered pill navbar | Career-first (Intro → Experience rows → Projects → Extras) |
| **3. Editorial Rails** *(Aetos-style)* | Vertical guide rails + hatched section dividers + optional ambient/textured side margins | Floating bottom icon dock | Compact index (Intro → Minimal Selected Work & OSS rows → Dock) |

### Why This Constraint Is a Superpower
1. **Strictly 1D vertical stacking:** Eliminates arbitrary `(x, y)` positioning, overlapping elements, and fragile multi-column page grids.
2. **Guaranteed plug-and-play compatibility:** Every component variant is engineered for the exact centered column width (~680–760px), so any variant can snap into any slot and look balanced immediately.
3. **Mobile responsiveness for free:** A single centered reading column naturally collapses to mobile viewports (`390px`) with zero layout refactoring.
4. **High visual variety with low complexity:** Portfolios feel dramatically different via **column framing** (open vs. rails vs. hatched dividers), **margin backdrop** (solid vs. subtle dots/grid/ambient texture), **navigation placement** (top bar vs. pill vs. floating dock), **theme**, and **per-section component variants**.

---

## 2. End-to-End User Flow

The user moves from intent → chosen blueprint → **the exact same Studio Editor (`/editor/[id]`)** used by pre-filled templates.

```text
Dashboard ("Build from scratch")
   │
   ▼
┌────────────────────────────────────────────────────────┐
│ Step 1: Section Intake (~15s)                          │
│ • Optional quick-start persona chips                   │
│ • Toggle desired sections (Hero, Experience, OSS, etc.)│
│ • Optional goal/focus pill (Proof / Career / Minimal)  │
└──────────────────────────┬─────────────────────────────┘
                           │
                           ▼
┌────────────────────────────────────────────────────────┐
│ Step 2: Choose Architecture (~15s)                     │
│ • 2–3 generated single-column wireframe blueprints     │
│   built from the user's EXACT selected sections        │
│ • Compare shell framing, nav placement & section order │
│ • Pick Dark/Light + Portfolio Title                    │
└──────────────────────────┬─────────────────────────────┘
                           │  POST /api/v1/portfolios (draft_content v2)
                           ▼
┌────────────────────────────────────────────────────────┐
│ Unified Studio Editor (/editor/[id])                   │
│ • Same 3-pane workspace as pre-filled templates        │
│ • Shell & Navigation pre-placed; content slots empty   │
│ • Drag-and-drop OR click-to-fill variants per slot     │
│ • Inline editing, inspector, undo/redo, live preview   │
└────────────────────────────────────────────────────────┘
```

### Step 1 — Section Intake (Low Friction, Zero Form Fatigue)
- **Grouped selectable section cards:**
  - *Essentials:* Hero / About *(recommended, pre-selected)*, Navigation *(Top Bar / Dock)*, Contact / Footer
  - *Work & Proof:* Projects, Experience, Open Source (OSS), Activity Heatmap (GitHub / LeetCode)
  - *Extras:* Tech Stack / Skills, Blogs / Writing, Achievements, Education
- **One-click persona presets** at the top (*Student / Fresher*, *Software Engineer*, *Open-Source Builder*, *Minimalist*) that pre-toggle a smart set of sections so undecided users aren't stuck—everything remains toggleable.
- **No upfront item-count questions** (e.g., "how many projects do you have?"). Asking for counts before editing adds friction and users change their minds inside the editor anyway.

### Step 2 — Architecture Blueprint Selection (2–3 Distinct Options)
Given the user's selected sections, a deterministic blueprint generator produces **3 meaningfully different single-column architectures**:
1. **Open Builder (Proof-First):** Open margins, flush top nav, orders Activity/Projects right under Hero before Experience.
2. **Clean Career (Career-First):** Open margins, floating pill top nav, leads with Experience & Credentials right under Hero before Projects/OSS.
3. **Editorial Rails (Compact Index):** Vertical guide rails, subtle hatched dividers between sections, optional ambient side backdrop, and a floating bottom dock; favors compact, scannable row layouts.

Each card renders a **live miniature wireframe** displaying the user's *exact* selected sections in that architecture's order and frame so the comparison is immediately visual and honest.

*(Note: Deep design of the architecture generator's scoring/rules and blueprint visuals will be iterated on next.)*

---

## 3. Key UX & Architecture Decisions (Researched Recommendations)

Based on modern component-builder patterns (Puck, Framer, Craft.js, Webflow) and `dnd-kit` best practices, here are the recommended decisions for the three core UX trade-offs:

### Decision 1: Guided Skeleton (Pre-Placed Shell & Nav, Empty Content Slots)
- **Selected Approach:** When the user lands in `/editor/[id]`, the chosen architecture's **Page Shell/Frame** (margins, rails, dividers) and **Navigation** (flush top bar, pill nav, or floating bottom dock) are already placed and styled, while **all content sections start as interactive Empty Slots** in the centered column.
- **Why this wins over 100% blank boxes:**
  - Preserves immediate visual continuity from Step 2—the user recognizes the architecture they just picked the instant the editor loads.
  - Keeps the creative freedom of dragging/picking every content component (`Hero`, `Projects`, `Experience`, `Activity`, `OSS`, etc.).
  - Navigation remains swappable anytime (e.g., switch from Top Pill to Floating Dock in one click).
- **Escape hatch for fast movers:** Offer a subtle, optional **"Auto-fill empty slots with matching variants"** action (in the canvas helper bar or `Components` tab) for users who want a quick starting fill and prefer tweaking variants afterward.

### Decision 2: Smart Sample Placeholders + Canonical Data for Lossless Swapping
- **Selected Approach:**
  1. Dropping or selecting a component variant into an empty slot populates it with **clean, realistic placeholder data** (just like Framer/Notion templates) so typography, spacing, and visual balance are immediately visible and guide what to write.
  2. **Canonical Section Data Model:** Every variant of a section reads from the **same underlying `props` shape** (e.g., `projects/cards-grid`, `projects/minimal-rows`, and `projects/bento` all consume `props.items: ProjectItem[]`).
  3. Variant-specific visual flags live separately in `variantOptions` (e.g. `{ showThumbnails: true, columns: 2 }`).
- **Why this is critical:**
  - Prevents "blank form paralysis" when a user drops a component.
  - Guarantees **100% lossless variant swapping**: a user can write 4 projects in `cards-grid`, switch to `minimal-rows` (Aetos-style), and switch back—without losing a single character.

### Decision 3: Triple-Path Component Placement (Snap-to-Slot + Free Insert + Click-to-Fill)
- **Selected Approach:** Support **both** drag-and-drop and click-to-fill inside one unified `dnd-kit` context:
  1. **Drag onto a matching Empty Slot:** Dragging a `Projects` variant from the left `Components` tab highlights matching `Projects` empty slots with an active drop ring and snaps cleanly into that slot on drop.
  2. **Drag between any two sections (Free Insert):** Dropping a component onto the gap between two existing sections inserts a brand-new filled section at that exact index—so users are never locked into only the sections picked in Step 1.
  3. **Click-to-Fill (Fast Path & Accessibility):** Clicking any empty slot on the canvas automatically opens that section's variant gallery in the Right Inspector (and shows a compact inline `"Choose layout"` prompt on the slot). One click fills the slot—essential for trackpads, keyboard users, and speed.
- **No dead ends:** Users can also `+ Add empty slot`, `Clear slot back to empty`, `Swap variant`, `Reorder`, `Toggle visibility`, or `Change Page Shell / Frame` anytime inside the editor.

---

## 4. Unified Studio Editor Integration

Both **Path A (Pre-filled Templates)** and **Path B (Empty Templates)** run inside the **exact same 3-pane Studio Editor** (`frontend/src/components/editor/canvas-editor.tsx`):

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ EditorTopBar: [←] [Layers] [Title] [Saved] [Undo/Redo]                     │
│               [Wireframe | Content | Preview]  [Desktop|Tablet|Mobile]     │
│               [Dark/Light] [Inspector] [Share / Publish]                   │
├──────────────────┬──────────────────────────────────┬──────────────────────┤
│ LEFT PANEL       │ CENTER CANVAS (Centered Column)  │ RIGHT INSPECTOR      │
│ [Layers|Comps]   │                                  │                      │
│                  │  ┌────────────────────────────┐  │ If Empty Slot:       │
│ Layers tab:      │  │ Navigation (pre-placed)    │  │ • Variant Gallery    │
│ • Nav            │  ├────────────────────────────┤  │   (click to fill)    │
│ • Hero [Empty]   │  │ [ ] Hero Slot              │  │ • Slot Actions       │
│ • Projects [●]   │  │     Drop component or      │  │   (Move / Remove)    │
│ • Exp [Empty]    │  │     [Choose variant →]     │  │                      │
│ • + Add Section  │  ├────────────────────────────┤  │ If Filled Section:   │
│                  │  │ Projects (cards-grid)      │  │ • Swap Variant bar   │
│ Components tab:  │  │ [Live editable component]  │  │ • Variant Options    │
│ • Auto-filtered  │  ├────────────────────────────┤  │ • Content Fields     │
│   to selected    │  │ [ ] Experience Slot        │  │ • Clear to Empty     │
│   slot (or All)  │  └────────────────────────────┘  │                      │
│ • Draggable      │                                  │ If Canvas / Page:    │
│   variant cards  │  (Preview mode hides all         │ • Shell / Frame      │
│                  │   unfilled empty slots!)         │ • Margin Backdrop    │
│                  │                                  │ • Theme & Typography │
└──────────────────┴──────────────────────────────────┴──────────────────────┘
```

### Editor Mode Behavior Across All 3 Modes
- **`Wireframe` mode:** Shows schematic blocks for all sections (both filled and empty slots) for high-level structure editing, fast drag reordering, and adding/removing slots.
- **`Content` mode:** Renders filled sections live (with inline editing & popovers) and renders unfilled slots as crisp, interactive drop-zone frames inside the centered column.
- **`Preview` mode & Public `/[username]`:** Automatically **hides/collapses** any section where `variant === null` or `visible === false`, upholding the core rule from [IDEA.md](./IDEA.md) that unfinished sections never break the live portfolio.

---

## 5. Technical Architecture & Data Model

### 5.1 Unified `PortfolioDocument` Schema (`schemaVersion: 2`)
Currently, `backend/app/schemas/portfolio.py` and `frontend/src/types/portfolio.ts` use `schemaVersion: 1` with only 5 section types (`hero`, `about`, `projects`, `experience`, `contact`) and require a non-empty `variant` string. Because Postgres stores `draft_content` and `published_content` in `JSONB`, evolving to `schemaVersion: 2` requires **zero database table migrations** and stays backward-compatible with existing v1 Vinit portfolios.

```json
{
  "schemaVersion": 2,
  "meta": {
    "title": "Sarthak — Software Engineer",
    "description": "Building fast developer tools and web apps."
  },
  "theme": {
    "preset": "minimal-dark",
    "mode": "dark",
    "accentColor": "#6366f1",
    "fontFamily": "inter"
  },
  "layout": {
    "architectureId": "editorial-rails",
    "columnWidth": "standard",
    "frameStyle": "rails",
    "dividerStyle": "hatched",
    "backdropStyle": "ambient-dots"
  },
  "sections": [
    {
      "id": "sec_nav_1",
      "type": "navigation",
      "variant": "floating-dock",
      "visible": true,
      "order": 0,
      "props": {
        "links": [
          { "label": "Home", "href": "#hero" },
          { "label": "Work", "href": "#projects" }
        ]
      },
      "variantOptions": { "showThemeToggle": true }
    },
    {
      "id": "sec_hero_1",
      "type": "hero",
      "variant": null,
      "visible": true,
      "order": 1,
      "props": {},
      "variantOptions": {}
    },
    {
      "id": "sec_projects_1",
      "type": "projects",
      "variant": "minimal-rows",
      "visible": true,
      "order": 2,
      "props": {
        "heading": "Selected Work",
        "items": [
          {
            "id": "proj_1",
            "title": "Kiban",
            "description": "High-throughput query engine in Rust.",
            "year": "2026",
            "repoHref": "https://github.com/...",
            "liveHref": "https://...",
            "stack": ["Rust", "PostgreSQL"]
          }
        ]
      },
      "variantOptions": { "showYear": true, "showStack": false }
    }
  ]
}
```

#### Key Schema Rules
- **Expanded `SectionType` union:**  
  `"navigation" | "hero" | "about" | "experience" | "projects" | "oss" | "activity" | "skills" | "blogs" | "achievements" | "education" | "contact" | "footer"`
- **Explicit Empty Slot representation:** `variant: string | null`. When `variant === null`, the section is an unfilled skeleton slot.
- **Central `layout` block (Centered Column Shell):**
  - `columnWidth`: `"narrow"` (680px) | `"standard"` (740px) | `"wide"` (800px)
  - `frameStyle`: `"open"` | `"rails"` | `"bordered"`
  - `dividerStyle`: `"space"` | `"line"` | `"hatched"`
  - `backdropStyle`: `"solid"` | `"dots"` | `"grid"` | `"ambient"`
  - `architectureId`: `"open-builder" | "clean-career" | "editorial-rails" | "custom"` (informational metadata, never locks editing)
- **Backward Compatibility:** Existing `schemaVersion: 1` documents (Vinit template) continue rendering cleanly via a version check or an automatic `v1 -> v2` hydrator until Vinit itself is expressed natively as a `v2` preset.

---

### 5.2 Declarative Component Registry (Puck-Inspired, Export-Ready)
Instead of hardcoding switch statements across `CanvasEditor`, `LayersPanel`, `InspectorPanel`, and `PortfolioRenderer`, introduce a single **Component Registry** (`frontend/src/components/portfolio/registry.ts`):

```ts
export interface VariantDefinition<TProps = Record<string, unknown>> {
  id: string;                      // e.g. "cards-grid", "minimal-rows", "bento"
  label: string;                   // Human-readable name
  description: string;             // Short 1-line summary for picker
  density: "compact" | "balanced" | "rich";
  thumbnail: React.ComponentType;  // Crisp SVG/JSX mini wireframe preview
  component: React.ComponentType<SectionComponentProps<TProps>>;
  defaultVariantOptions?: Record<string, unknown>;
}

export interface SectionDefinition<TProps = Record<string, unknown>> {
  type: SectionType;
  label: string;
  category: "essentials" | "work" | "extras";
  icon: React.ComponentType<{ className?: string }>;
  allowMultiple: boolean;          // e.g. false for navigation/hero, true for custom/projects
  defaultSampleProps: () => TProps;
  variants: VariantDefinition<TProps>[];
}
```

**Export-Readiness Rule (from [ARCHITECTURE.md](./ARCHITECTURE.md)):**  
Every `variant.component` inside `frontend/src/components/portfolio/` stays **100% pure**—receiving only serializable `props`, `variantOptions`, `theme`, and an optional `editorBridge` for inline editing. Zero Zustand imports, zero API calls—keeping future **Export to GitHub** clean from day one.

---

### 5.3 Drag-and-Drop Architecture (`dnd-kit`)
Use a single root `<DndContext>` in `CanvasEditor` bridging the **Components Palette** and the **Centered Column Canvas**:

```text
<DndContext sensors={sensors} collisionDetection={...} onDragStart onDragOver onDragEnd>
  <EditorLayout>
    <LeftPanel>
      {/* Layers Tab: SortableContext for quick reordering */}
      {/* Components Tab: useDraggable items with id="palette::<type>::<variant>" */}
    </LeftPanel>

    <CenteredColumnCanvas>
      {/* Root useDroppable("canvas-root") fallback when empty */}
      <SortableContext items={sectionIds} strategy={verticalListSortingStrategy}>
        {sections.map(section => (
          section.variant === null
            ? <EmptySlotDropZone key={section.id} section={section} />   // useSortable + type-aware drop target
            : <FilledSectionFrame key={section.id} section={section} />  // useSortable + gap insert indicators
        ))}
      </SortableContext>
    </CenteredColumnCanvas>

    <RightInspector />
  </EditorLayout>

  <DragOverlay>
    {/* Detached floating ghost preview of dragged palette card or section */}
  </DragOverlay>
</DndContext>
```

**Critical `dnd-kit` Guardrails:**
- **Namespaced IDs & `data.current.source`:** Distinguish `"palette"` items (instantiate/fill) from `"canvas"` / `"layer"` items (reorder).
- **Pointer activation threshold:** `useSensor(PointerSensor, { activationConstraint: { distance: 8 } })` so clicking a palette card or section never triggers an accidental drag.
- **Smart drop resolution (`onDragEnd`):**
  - Palette item dropped onto an **empty slot of the same `SectionType`** → `fillSlot(slotId, variantId)` (snaps in & populates sample props if `props` is empty).
  - Palette item dropped onto an **already filled section of the same `SectionType`** → offers swap or inserts adjacent (default: insert at drop index unless dropped directly on a dedicated "Drop to swap" zone, avoiding accidental overwrites).
  - Palette item dropped onto a **gap / different section type** → `insertSectionAt(index, type, variantId)` (creates a new filled section right there).
  - Canvas/Layer item dropped onto another section → `reorderSections(activeId, overId)`.
- **Full Undo/Redo:** All mutations (`fillSlot`, `swapVariant`, `clearSlot`, `insertSectionAt`, `removeSection`, `reorderSections`, `updateSectionProps`, `updateLayout`) go through Zustand + `zundo` (`temporal`) so `Ctrl+Z` / `Ctrl+Shift+Z` undoes any drop, swap, or edit cleanly.

---

### 5.4 Backend Impact (Minimal & Clean)
In `backend/app/schemas/portfolio.py`:
1. Expand `SectionType` `Literal` to include all first-class section types.
2. Update `PortfolioSection.variant` to `str | None = None` and add optional `variant_options: dict[str, Any] = Field(default_factory=dict, alias="variantOptions")`.
3. Add optional `PortfolioLayout` model (`architectureId`, `columnWidth`, `frameStyle`, `dividerStyle`, `backdropStyle`) on `PortfolioDocument`.
4. Keep `POST /api/v1/portfolios` and `PATCH /api/v1/portfolios/{id}` unchanged in route contract—they already persist `draft_content` as validated JSONB!

---

## 6. Suggested Implementation Phases

| Phase | Goal | Key Deliverables |
|---|---|---|
| **Phase 1: Schema v2 & Registry Core** | Establish the unified data & component contract | Update Pydantic + Zod schemas (`v2`), build `PageShell` (open / rails / hatched / backdrop), build `SECTION_REGISTRY` + `PortfolioRenderer` |
| **Phase 2: Starter Variant Library** | Make the single-column builder shine visually | 2–3 distinct variants per core section (`navigation`, `hero`, `experience`, `projects`, `oss`, `activity`, `skills`, `contact`) inspired by the 3 reference archetypes |
| **Phase 3: Pre-Editor Intake & Blueprints** | Deliver the Path B entry experience | 2-step `/dashboard/new` flow: Section Picker + Persona Presets → 3 live wireframe Architecture Blueprints → create & open in Studio |
| **Phase 4: Unified Studio Upgrades** | Seamless empty-slot editing inside existing editor | `Layers \| Components` left panel tabs, `EmptySlotDropZone` UI, `dnd-kit` palette-to-canvas drops, Inspector variant picker & lossless swapper, Zustand/Zundo wiring |
| **Phase 5: Template Unification** | Bring Path A & Path B onto one engine | Express Vinit template (and new Vedant/Aetos-inspired templates) as pure `v2` JSON presets so template users also get variant swapping & section additions |

---

## 7. Open Topics for Next Ideation Session

Things we intentionally kept open to brainstorm and refine next:

1. **Architecture Generator Rules:** How exactly should the 2–3 architectures be designed, named, and adapted when a user picks unusual section combinations (e.g., only 3 sections vs. 9 sections)?
2. **Starter Variant Catalog:** Exact list of 2–3 variants to build first for each section type (and how closely to mirror the Vinit / Vedant / Aetos reference aesthetics).
3. **Ambient Margin Backdrops:** For the "Editorial Rails" style (like Reference 3), should users pick from curated built-in CSS/canvas patterns (dot matrix, ASCII/pixel texture, subtle grain, radial glow) and/or upload a custom side-margin image?
4. **Section-Specific Integrations:** How should live integrations (`GitHub` / `LeetCode` heatmaps, `Open Source` merged PR fetcher) behave when dropped from an empty slot?
5. **Template Unification Timing:** Whether to run `v2` alongside the existing `v1` Vinit editor first (zero risk to existing templates) and unify afterward, or migrate Vinit immediately in Phase 1.
