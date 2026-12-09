# Bragpage — Project Idea

## 1. Overview
**Product name: Bragpage**

A platform for students and working professionals to easily create and host personal portfolio websites that showcase their work, education, and skills (similar to sites like `vinitpatil.me`).

## 2. The Problem
Building a personal portfolio website is difficult. Users have to figure out and manage multiple things on their own:
* Readability and clean UI
* Proper website architecture and skeleton
* The technical effort of building a website from scratch
* Knowing what content to write (About, project descriptions)

## 3. The Solution
A guided, template-and-component-based website builder that handles the structural planning for the user while still giving them creative freedom. There are two ways to start:

### Path A — Start from a Template (default, fastest)
* A **Templates** section offers 3–4 ready-made, full-fledged portfolios with all components already in place.
* The user only fills in their own information (name, bio, projects, links, etc.).
* Templates are built from the same components as the builder, so they stay fully editable afterwards (swap a component, reorder or remove sections, change theme).
* Suggested template variety: developer/engineer, designer/visual, minimal student/fresher, general professional.
* Empty sections hide or collapse automatically so the site never looks broken.

### Path B — Build from Scratch
1. **Select Sections:** The user chooses which sections they want and how many (About, Project Experience, GitHub-style Heatmaps, Contacts, etc.).
2. **Requirement Analysis & Skeleton Generation:** The platform generates a proper website architecture, skeleton, and empty template to work on (similar to a Figma workspace).
3. **Drag-and-Drop Customization:** Starting from the empty template, the user drags and drops pre-defined components into each section.
4. **Variety & Creative Freedom:** Each section offers a wide variety of pre-defined components so users aren't locked into one rigid layout.

## 4. Hosting & Marketing
* Users publish directly from the platform.
* Portfolios are hosted at a shareable URL: `bragpage/theirusername`.
* Sharing these links gives users an easy way to share their portfolio and gives the platform organic marketing.
* Reserve usernames that clash with platform routes (`admin`, `login`, `api`, `templates`, etc.).

## 5. Monetization
**Free tier**
* 1 portfolio
* Access to all templates
* `bragpage/username` URL

**Paid tier**
* Up to 3 portfolios
* Export portfolio to GitHub as a codebase

**Notes / ideas to evaluate** (suggestions, not decided)
* The "3 portfolios" limit is a weak selling point on its own; custom domain, removing platform branding, analytics, and premium templates tend to convert better.
* Export could let users leave without the platform branding, so consider a one-time export purchase, an export limit, or a small removable "built with" credit.
* Price for the audience (students are price-sensitive); test price points with early users.
* Skip payments in the MVP; add the paid tier once real users are publishing.

## 6. Tech Stack

### Original plan
* Backend: Python
* Frontend: React
* Database: Neon (Postgres)

### Suggested additions and tweaks
| Layer | Choice | Why |
|---|---|---|
| Frontend | React via **Next.js** + TypeScript + Tailwind | Server-side rendering/static generation for public portfolios (SEO, link previews) |
| Drag-and-drop | dnd-kit | Mature React DnD library |
| Editor state | Zustand (with undo/redo) | Simple state management for the builder |
| Backend | **FastAPI** (Python) + Pydantic | Fast, async, and validates the portfolio JSON structure |
| Database | **Neon Postgres** with JSONB | Store portfolios as structured JSON (sections → components → props); relational tables for users, templates, published sites |
| Image storage | Cloudflare R2 (or S3) | Don't store uploads in the DB or on the server disk; free egress on R2 |
| Auth | Clerk / Supabase Auth / similar | Don't build auth from scratch; social login (Google, GitHub) fits the audience |
| Background jobs | Celery or ARQ + Redis (later) | Fetch and cache GitHub heatmap data on a schedule |
| CDN / caching | Cloudflare (or Vercel edge) | Cache public portfolio pages; invalidate on republish |

### Key architecture decisions
1. **Editor and public site are separate.** The editor is a heavy interactive app; the public portfolio is a lightweight renderer reading saved JSON. Both share one component library so what users see in the editor matches what gets published.
2. **Published portfolios shouldn't depend on the backend.** On Publish, save static output (HTML/JSON) to R2/CDN so public pages stay fast even if the backend sleeps or is down.
3. **Templates = presets of the same data model.** A template is just a preset arrangement of sections/components stored as JSON, so templates and custom builds share one system and stay editable.
4. **Design for export from day one.** The renderer should be able to output a clean standalone project (for the GitHub export) rather than relying on platform-specific code.
5. **Responsive by default.** Most recruiters will open links on phones.
6. **Optional simplification for MVP:** Next.js API routes + Neon can cover the MVP in one codebase; add the Python backend when needed (e.g., AI features, resume parsing).

## 7. Running on Free Services (initial phase)
Limits change often; re-verify before launch.

* **Neon Free:** 100 projects, 1 GB storage per project, 100 CU-hours compute per project per month. Writes that increase storage fail at the limit (no surprise bills). Upgrading is a billing change, not a data migration.
* **Cloudflare R2 Free:** 10 GB storage, 1M write/list operations, 10M read operations per month, free egress.
* **Cloudflare Workers/Pages Free:** around 100k requests/day on Workers.
* **Render Free (Python API):** spins down after 15 minutes idle, about 1 minute to wake, ephemeral filesystem. Fine for the editor in early testing, not for serving public portfolios.
* **Vercel Hobby:** restricted to non-commercial personal use. Fine for private testing; a public commercial product needs Pro or a different host.
* **Domain:** the one unavoidable paid item (~₹800–1,000/year).

**Expected paid triggers:** an always-on backend, high image/storage usage, taking payments, custom domains for users.

## 8. Suggested MVP
* About 5 sections, 2–3 component variants each
* 3–4 templates with a simple fill-in-your-info flow
* Fixed set of themes (colors, fonts, light/dark)
* Publish to `username` URL
* Basic auth
* No payments, no GitHub export, no custom domains yet



