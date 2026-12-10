# Bragpage — System Architecture

This document defines the initial architecture for **Bragpage**, aligning with the product vision in [IDEA.md](./IDEA.md).

---

## 1. High-Level Architecture

Bragpage splits concerns across a **Frontend (Next.js)** and **Backend (FastAPI)** connected to **Neon Postgres** and **Cloudflare R2**:

```text
                  ┌───────────────────────────────────────┐
                  │         Cloudflare Edge / CDN         │
                  │   (Caches published public sites &    │
                  │    serves uploaded assets from R2)    │
                  └───────────────────┬───────────────────┘
                                      │
          ┌───────────────────────────┴───────────────────────────┐
          ▼                                                       ▼
┌──────────────────────────────┐                        ┌──────────────────────┐
│    Frontend (Next.js App)    │  REST JSON (HTTPS)     │   Backend (FastAPI)  │
│  ──────────────────────────  │ ◄────────────────────► │ ──────────────────── │
│  • Marketing & Templates     │                        │ • Pydantic Schema    │
│  • Interactive Builder       │                        │   Validation         │
│    (dnd-kit + Zustand)       │                        │ • Portfolio CRUD     │
│  • Public Renderer           │                        │ • Publish Pipeline   │
│    (/<username>)             │                        │ • R2 Presigned URLs  │
└──────────────────────────────┘                        └──────────┬───────────┘
                                                                   │
                                               ┌───────────────────┴──────────────────┐
                                               ▼                                      ▼
                                   ┌───────────────────────┐              ┌───────────────────────┐
                                   │     Neon Postgres     │              │    Cloudflare R2      │
                                   │ • users               │              │ • Uploaded images     │
                                   │ • portfolios (JSONB)  │              │ • Published static    │
                                   │ • templates  (JSONB)  │              │   JSON snapshots      │
                                   └───────────────────────┘              └───────────────────────┘
```

### Core Architectural Principles
1. **Shared Component Library (`frontend/src/components/portfolio/`)**:
   Both the interactive builder and the public `/[username]` renderer import the exact same portfolio section components. What users edit is identical to what visitors see.
2. **Export-Ready Components from Day One**:
   Components inside `components/portfolio/` take plain serializable JSON props and theme tokens—no editor store hooks, no platform API calls—so the future **Export to GitHub** feature can bundle them cleanly.
3. **Unified JSON Document Model**:
   Templates (Path A) and from-scratch builds (Path B) use the exact same `PortfolioDocument` schema. A template is simply a preset JSON document.
4. **Draft vs. Published Separation**:
   Each portfolio stores `draft_content` (editable in the builder) and `published_content` (live snapshot) separately so edits never break a live URL.
5. **Decoupled Public Delivery**:
   On publish, the backend validates the document, updates `published_content`, and can write a static JSON snapshot to Cloudflare R2 / CDN so public pages load quickly even if the API sleeps.

---

## 2. Repository Layout

```text
Bragpage/
├── IDEA.md                        # Product vision and MVP roadmap
├── ARCHITECTURE.md                # System architecture reference (this file)
├── .gitignore
├── frontend/                      # Next.js (App Router) + React + TypeScript + Tailwind
│   ├── src/
│   │   ├── app/
│   │   │   ├── (marketing)/       # Landing page & /templates showcase
│   │   │   ├── (builder)/         # /editor interactive drag-and-drop builder
│   │   │   └── [username]/        # Public portfolio route (bragpage/<username>)
│   │   ├── components/
│   │   │   ├── portfolio/         # Pure, export-ready section components (Hero, About, Projects, Experience, Contact)
│   │   │   ├── renderer/          # Lightweight JSON-to-UI PortfolioRenderer
│   │   │   └── editor/            # Builder canvas, section picker, inspector, theme controls
│   │   ├── store/                 # Zustand editor state + undo/redo (zundo)
│   │   ├── types/                 # TypeScript PortfolioDocument & theme contracts
│   │   ├── templates/             # Preset JSON templates (Developer, Designer, Minimal, General)
│   │   └── lib/                   # API client, reserved username rules, class helpers
│   └── package.json
└── backend/                       # FastAPI + Pydantic v2 + Async SQLAlchemy + Neon Postgres
    ├── app/
    │   ├── main.py                # FastAPI entrypoint, CORS, lifespan, routers
    │   ├── core/
    │   │   ├── config.py          # Environment settings (pydantic-settings)
    │   │   └── database.py        # Async SQLAlchemy engine & session factory
    │   ├── models/                # Relational ORM models (User, Portfolio, Template)
    │   ├── schemas/               # Pydantic v2 models mirroring PortfolioDocument
    │   ├── api/v1/                # Versioned REST endpoints (health, portfolios, templates, public)
    │   └── services/              # Publishing, slug reservation, R2 storage helpers
    ├── requirements.txt
    └── .env.example
```

---

## 3. Core Portfolio JSON Schema (MVP)

Portfolios are stored as `JSONB` in Postgres and validated with both **Pydantic (backend)** and **Zod/TypeScript (frontend)**:

```json
{
  "schemaVersion": 1,
  "meta": {
    "title": "Jane Doe — Software Engineer",
    "description": "Personal portfolio of Jane Doe"
  },
  "theme": {
    "preset": "minimal-dark",
    "mode": "dark",
    "accentColor": "#6366f1",
    "fontFamily": "inter"
  },
  "sections": [
    {
      "id": "sec_hero_1",
      "type": "hero",
      "variant": "centered",
      "visible": true,
      "order": 0,
      "props": {
        "name": "Jane Doe",
        "headline": "Full-Stack Developer",
        "bio": "Building fast, thoughtful web apps.",
        "ctaLabel": "View Projects",
        "ctaHref": "#projects"
      }
    }
  ]
}
```

### MVP Sections (5 sections × 2–3 variants each)
1. `hero` — `centered`, `split`, `minimal`
2. `about` — `bio-card`, `two-column`, `skills-grid`
3. `projects` — `cards-grid`, `featured-list`, `bento`
4. `experience` — `timeline`, `compact-list` (covers both work experience & education)
5. `contact` — `social-links`, `minimal-footer`, `cta-banner`

Empty sections automatically collapse/hide in the public renderer so unfinished portfolios still look polished.

---

## 4. Relational Database Schema (Neon Postgres)

- **`users`**: `id`, `auth_provider_id`, `email`, `username` (unique, validated against reserved routes), `display_name`, `avatar_url`, `created_at`
- **`portfolios`**: `id`, `user_id` (FK), `slug` (unique public path), `title`, `draft_content` (`JSONB`), `published_content` (`JSONB`, nullable), `is_published`, `published_at`, `updated_at`
- **`templates`**: `id`, `slug`, `name`, `category` (`developer`, `designer`, `student`, `professional`), `thumbnail_url`, `content` (`JSONB`), `is_active`

Reserved slugs blocked at both frontend and backend layers:
`admin`, `api`, `app`, `auth`, `dashboard`, `docs`, `editor`, `login`, `logout`, `pricing`, `register`, `settings`, `signup`, `static`, `templates`, `www`.

---

## 5. Local Development Commands

### Frontend (`frontend/`)
```bash
cd frontend
npm run dev
```
Runs at `http://localhost:3000`.

### Backend (`backend/`)
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000
```
Runs at `http://localhost:8000` (OpenAPI docs at `http://localhost:8000/docs`).
