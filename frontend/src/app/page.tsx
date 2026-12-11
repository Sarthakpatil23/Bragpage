import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  Code2,
  EyeOff,
  ExternalLink,
  GitBranch,
  GraduationCap,
  Layers,
  LayoutTemplate,
  Palette,
  Rocket,
  Smartphone,
  Sparkles,
  Undo2,
  Zap,
} from "lucide-react";
import {
  ConfettiDashes,
  HandOval,
  LoopUnderline,
  SquiggleUnderline,
  SweepUnderline,
} from "@/components/landing/hand-drawn";
import {
  AutoCollapseGraphic,
  CtaLaunchCrest,
  FeaturedBuilderGraphic,
  HeroLeftArtifact,
  HeroRightArtifact,
  MiniTemplateThumb,
  SharePlaneSpot,
  SnapBlocksSpot,
} from "@/components/landing/micro-illustrations";
import { HeroPreview } from "@/components/landing/hero-preview";
import { SectionShowcase } from "@/components/landing/section-showcase";
import { UsernameChecker } from "@/components/landing/username-checker";
import { FaqAccordion } from "@/components/landing/faq-accordion";
import { ThemeToggle } from "@/components/landing/theme-toggle";

const FEATURE_GRID = [
  {
    icon: LayoutTemplate,
    title: "Multiple variants per section.",
    description:
      "Switch a project section from cards to a bento grid or featured list without retyping your content.",
  },
  {
    icon: Palette,
    title: "Curated themes.",
    description:
      "Toggle light or dark mode, typography pairings, and balanced color accents in one click.",
  },
  {
    icon: EyeOff,
    title: "Auto-collapsing empty sections.",
    description:
      "Leave a section blank while you iterate—it hides cleanly on the live site so nothing ever looks unfinished.",
  },
  {
    icon: Undo2,
    title: "Instant undo & redo.",
    description:
      "Experiment freely with layouts, reorder blocks, and step back through your edit history effortlessly.",
  },
  {
    icon: Smartphone,
    title: "Responsive by default.",
    description:
      "Recruiters open portfolio links on their phones. Every Bragpage component adapts cleanly out of the box.",
  },
  {
    icon: Zap,
    title: "Fast static publishing.",
    description:
      "Published portfolios are cached at the edge so your link loads instantly whenever someone clicks your resume.",
  },
];

const TEMPLATE_PERSONAS = [
  {
    key: "developer" as const,
    icon: Code2,
    title: "Developers & Engineers",
    items: "Project case studies · Tech stack badges · GitHub links",
  },
  {
    key: "designer" as const,
    icon: Palette,
    title: "Designers & Visual Makers",
    items: "Editorial hero · Visual work grid · Process highlights",
  },
  {
    key: "student" as const,
    icon: GraduationCap,
    title: "Students & Freshers",
    items: "Education timeline · Hackathon wins · Internship CTA",
  },
  {
    key: "professional" as const,
    icon: Briefcase,
    title: "General Professionals",
    items: "Executive bio · Role history · Direct contact banner",
  },
];

function PullQuote({
  quote,
  author,
  role,
  initials,
}: {
  quote: string;
  author: string;
  role: string;
  initials: string;
}) {
  return (
    <figure className="mx-auto my-24 max-w-[700px] px-6 text-center md:my-32">
      <blockquote className="text-[22px] font-bold leading-[1.2] tracking-[-0.015em] text-[var(--color-text-quote)] text-balance sm:text-[30px]">
        “{quote}”
      </blockquote>
      <figcaption className="mt-6 flex items-center justify-center gap-3 text-left">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-bg-subtle)] text-[13px] font-bold text-[var(--color-text-primary)] ring-1 ring-[var(--color-border-subtle)]"
        >
          {initials}
        </span>
        <div>
          <p className="text-[14px] font-semibold leading-[1.2] text-[var(--color-text-heading)]">
            {author}
          </p>
          <p className="mt-0.5 text-[13px] leading-[1.2] text-[var(--color-text-secondary)]">
            {role}
          </p>
        </div>
      </figcaption>
    </figure>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-[var(--color-bg-page)] text-[var(--color-text-primary)]">
      {/* 0. Minimal Static Navbar (Full-bleed, 60px, Tally cadence) */}
      <header className="w-full px-5 py-4">
        <nav
          aria-label="Primary"
          className="flex items-center justify-between"
        >
          <a
            href="#"
            className="inline-flex items-baseline gap-0.5 font-[family-name:var(--font-wordmark)] text-[22px] font-extrabold tracking-[-0.03em] text-[var(--color-text-heading)]"
          >
            <span>bragpage</span>
            <span className="text-[var(--color-brand-accent)]">*</span>
          </a>

          <div className="flex items-center gap-1 sm:gap-2">
            <a
              href="#templates"
              className="hidden rounded-[7px] px-2.5 py-1.5 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-hover-ghost)] sm:inline-block"
            >
              Templates
            </a>
            <a
              href="#features"
              className="hidden rounded-[7px] px-2.5 py-1.5 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-hover-ghost)] md:inline-block"
            >
              Features
            </a>
            <a
              href="#faq"
              className="rounded-[7px] px-2.5 py-1.5 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-hover-ghost)]"
            >
              FAQ
            </a>
            <Link
              href="/login"
              className="rounded-[7px] px-2.5 py-1.5 text-[14px] font-medium text-[var(--color-text-primary)] transition-colors duration-150 hover:bg-[var(--color-hover-ghost)]"
            >
              Log in
            </Link>
            <ThemeToggle />
            <Link
              href="/signup"
              className="bp-btn-primary bp-btn-primary-sm ml-1"
            >
              Create portfolio
            </Link>
          </div>
        </nav>
      </header>

      <main>
        {/* 1. Hero Section + Interactive Portfolio Preview */}
        <section className="mt-12 mb-32 w-full sm:mt-20 md:mb-48">
          {/* 3-Column Hero Header Grid: clear 32px column separation so faces, devices, and headline breathe cleanly */}
          <div className="mx-auto grid w-full max-w-[1400px] items-center gap-8 px-6 xl:grid-cols-[276px_minmax(0,660px)_276px] xl:justify-center">
            <div className="hidden xl:flex xl:justify-end">
              <HeroLeftArtifact />
            </div>

            <div className="mx-auto max-w-[660px] text-center">
              <h1 className="text-[36px] font-bold leading-[1.06] tracking-[-0.03em] text-[var(--color-text-heading)] text-balance sm:text-[56px] md:text-[64px] md:leading-[1.0] md:tracking-[-0.035em]">
                The{" "}
                <span className="relative inline-block">
                  simplest
                  <SquiggleUnderline className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-2.5 sm:h-4" />
                </span>{" "}
                way to build your portfolio
              </h1>

              <p className="mx-auto mt-6 max-w-[580px] text-[18px] font-medium leading-[1.35] text-[var(--color-text-primary)] text-pretty sm:text-[22px] sm:leading-[1.28]">
                Say goodbye to staring at a blank code editor. Meet Bragpage — the
                guided, component-based portfolio builder for students and
                professionals.
              </p>

              <div className="mt-7 flex flex-col items-center gap-2">
                <Link href="/signup" className="bp-btn-primary">
                  <span>Build your Bragpage</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <p className="text-[13px] text-[var(--color-text-secondary)]">
                  Free to start · No coding required
                </p>
              </div>
            </div>

            <div className="hidden xl:flex xl:justify-center">
              <HeroRightArtifact />
            </div>
          </div>

          {/* Interactive macOS Hero Product Preview + Social Proof (aligned to 976px page column) */}
          <div className="mx-auto w-full max-w-[976px] px-6">
            <div id="hero-preview" className="mt-12 scroll-mt-8 sm:mt-16">
              <HeroPreview />
            </div>

            {/* Audience / Social Proof Strip */}
            <div className="mt-12 text-center">
              <p className="text-[14px] font-medium text-[var(--color-text-muted)]">
                Designed for ambitious builders shipping their next chapter
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[14px] font-semibold tracking-[-0.01em] text-[var(--color-text-primary)]/80">
                <span>CS Students</span>
                <span aria-hidden="true" className="text-[var(--color-text-muted)]/40">·</span>
                <span>Software Engineers</span>
                <span aria-hidden="true" className="text-[var(--color-text-muted)]/40">·</span>
                <span>Product Designers</span>
                <span aria-hidden="true" className="text-[var(--color-text-muted)]/40">·</span>
                <span>Indie Hackers</span>
                <span aria-hidden="true" className="text-[var(--color-text-muted)]/40">·</span>
                <span>Job Seekers</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Section 1 — "A portfolio builder like no other" (Bento Grid) */}
        <section
          id="features"
          className="mx-auto mb-32 w-full max-w-[976px] px-6 md:mb-48"
        >
          <div className="max-w-[600px]">
            <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--color-text-heading)] sm:text-[36px]">
              A portfolio builder like no other
            </h2>
            <p className="mt-3 text-[18px] font-medium leading-[1.35] text-[var(--color-text-primary)] text-pretty sm:text-[22px] sm:leading-[1.28]">
              Bragpage handles page structure, spacing, and readability—so you
              can focus on showing off your best work.
            </p>
          </div>

          {/* Row 1: Full-width Featured Double-Ring Card */}
          <div className="bp-card-featured mt-10 overflow-hidden p-8 sm:p-10">
            <div className="grid items-center gap-6 md:grid-cols-[1.15fr_1fr]">
              <div>
                <h3 className="bp-gradient-title text-[24px] font-extrabold leading-[1.15] sm:text-[26px]">
                  Two ways to start, one editable builder
                </h3>
                <p className="mt-3 text-[16px] leading-[1.55] text-[var(--color-text-primary)] text-pretty">
                  Start with a complete template and fill in your details in
                  minutes—or pick your sections and drag components onto a
                  clean skeleton workspace. Both share the exact same engine, so
                  templates stay 100% editable forever.
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-brand-tint)] px-3 py-1 text-[12.5px] font-semibold text-[var(--color-text-heading)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-brand-accent)]" />
                    Path A · Ready-made templates
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-cta-tint)] px-3 py-1 text-[12.5px] font-semibold text-[var(--color-cta-tint-text)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-cta-solid)]" />
                    Path B · Drag-and-drop from scratch
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <FeaturedBuilderGraphic />
              </div>
            </div>
          </div>

          {/* Row 2: Asymmetric 60/40 Bento Split */}
          <div className="mt-8 grid gap-8 md:grid-cols-[1.5fr_1fr]">
            {/* Left 60% Card */}
            <div className="bp-card flex flex-col justify-between overflow-hidden p-8">
              <div>
                <Layers
                  className="h-5 w-5 text-[var(--color-brand-accent)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-[18px] font-extrabold leading-[1.15] text-[var(--color-text-heading)]">
                  Drag, drop &amp; reorder freely
                </h3>
                <p className="mt-2 text-[16px] leading-[1.5] text-[var(--color-text-primary)] text-pretty">
                  Powered by a structured JSON layout model—swap section
                  variants, reorder your story, and see exact WYSIWYG updates
                  before you publish.
                </p>
              </div>

              {/* Clean mini builder stack visual */}
              <div className="mt-7 space-y-2 rounded-lg border border-[var(--color-border-hairline)] bg-[var(--illus-surface)] p-4">
                {[
                  { label: "01 · Hero", variant: "Minimal Editorial", active: true },
                  { label: "02 · Projects", variant: "Cards Grid", active: false },
                  { label: "03 · Experience", variant: "Timeline", active: false },
                  { label: "04 · Contact", variant: "CTA Banner", active: false },
                ].map((row) => (
                  <div
                    key={row.label}
                    className={
                      row.active
                        ? "flex items-center justify-between rounded-md border border-[var(--color-brand-accent)]/50 bg-[var(--illus-card-bg)] px-3 py-2 shadow-xs"
                        : "flex items-center justify-between rounded-md border border-[var(--color-border-hairline)] bg-[var(--illus-card-bg)] px-3 py-2"
                    }
                  >
                    <span className="text-[13px] font-semibold text-[var(--color-text-heading)] tabular-nums">
                      {row.label}
                    </span>
                    <span className="rounded bg-[var(--color-bg-subtle)] px-2 py-0.5 text-[11.5px] font-medium text-[var(--color-text-muted)]">
                      {row.variant}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 40% Card */}
            <div className="bp-card flex flex-col justify-between p-8">
              <div>
                <Sparkles
                  className="h-5 w-5 text-[var(--color-brand-accent)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-[18px] font-extrabold leading-[1.15] text-[var(--color-text-heading)]">
                  Never looks half-baked
                </h3>
                <p className="mt-2 text-[16px] leading-[1.5] text-[var(--color-text-primary)] text-pretty">
                  Don’t know what to write? Built-in copy prompts guide your
                  About and project descriptions.
                </p>
                <p className="mt-3 text-[16px] leading-[1.5] text-[var(--color-text-primary)] text-pretty">
                  And any section you leave empty{" "}
                  <strong className="font-semibold text-[var(--color-text-heading)]">
                    collapses automatically
                  </strong>{" "}
                  so your live site stays razor-sharp from day one.
                </p>
              </div>

              <AutoCollapseGraphic />
            </div>
          </div>

          <PullQuote
            quote="I spent three weekends tweaking CSS on a blank Next.js template and still never shipped. A guided builder with real taste would have saved me weeks."
            author="Early Student Feedback"
            role="Final-Year Computer Science Undergrad"
            initials="CS"
          />
        </section>

        {/* 3. Section 2 — "Simple but flexible" */}
        <section className="mx-auto mb-32 w-full max-w-[976px] px-6 md:mb-48">
          <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[560px]">
              <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--color-text-heading)] sm:text-[36px]">
                Simple,{" "}
                <span className="relative inline-block">
                  but flexible
                  <LoopUnderline className="absolute -bottom-2 left-0 h-3 w-full" />
                </span>
              </h2>
              <p className="mt-3 text-[18px] font-medium leading-[1.35] text-[var(--color-text-primary)] text-pretty sm:text-[22px] sm:leading-[1.28]">
                Every essential portfolio section crafted with multiple
                interchangeable layouts—so your site looks like you, not a clone.
              </p>
            </div>

            {/* Perched code-native SVG spot illustration resting cleanly on top-right edge of card */}
            <SnapBlocksSpot className="pointer-events-none relative z-10 -mb-3 hidden h-[104px] w-[180px] shrink-0 select-none md:block" />
          </div>

          <div className="mt-8 md:mt-0">
            <SectionShowcase />
          </div>

          {/* 3x2 Borderless Feature Grid (Tally signature rhythm) */}
          <div className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
            {FEATURE_GRID.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title}>
                  <Icon
                    className="h-5 w-5 text-[var(--color-brand-accent)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <p className="mt-3 text-[15.5px] leading-[1.55] text-[var(--color-text-muted)] text-pretty">
                    <strong className="font-semibold text-[var(--color-text-heading)]">
                      {feature.title}
                    </strong>{" "}
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Section 3 — "Share your work anywhere" (Hand-drawn oval around Share) */}
        <section
          id="claim"
          className="mx-auto mb-32 w-full max-w-[976px] px-6 md:mb-48"
        >
          <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[560px]">
              <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--color-text-heading)] sm:text-[36px]">
                <span className="relative mr-1.5 inline-block px-2 py-0.5">
                  Share
                  <HandOval className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)]" />
                </span>{" "}
                your work anywhere
              </h2>
              <p className="mt-3 text-[18px] font-medium leading-[1.35] text-[var(--color-text-primary)] text-pretty sm:text-[22px] sm:leading-[1.28]">
                Publish in one click to a fast, clean link—and keep full
                ownership of your code as you grow.
              </p>
            </div>

            {/* Perched code-native SVG paper plane illustration resting cleanly on top-right edge */}
            <SharePlaneSpot className="pointer-events-none relative z-10 -mb-3 hidden h-[98px] w-[184px] shrink-0 select-none md:block" />
          </div>

          {/* Asymmetric 60/40 Interactive Bento Grid */}
          <div className="mt-8 grid gap-8 md:mt-0 md:grid-cols-[1.5fr_1fr]">
            <UsernameChecker />

            <div className="flex flex-col gap-6">
              <div className="bp-card p-6">
                <Rocket
                  className="h-5 w-5 text-[var(--color-brand-accent)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="mt-2.5 text-[18px] font-extrabold leading-[1.15] text-[var(--color-text-heading)]">
                  One-click publish
                </h3>
                <p className="mt-1.5 text-[15px] leading-[1.5] text-[var(--color-text-primary)]">
                  Static snapshots served over CDN—so your portfolio stays fast
                  24/7 with zero server setup.
                </p>
              </div>

              <div className="bp-card p-6">
                <ExternalLink
                  className="h-5 w-5 text-[var(--color-brand-accent)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <h3 className="mt-2.5 text-[18px] font-extrabold leading-[1.15] text-[var(--color-text-heading)]">
                  Bragpage links
                </h3>
                <p className="mt-1.5 text-[15px] leading-[1.5] text-[var(--color-text-primary)]">
                  Clean, human-readable URLs built for resumes and bios:
                </p>
                <div className="mt-3 inline-flex items-center gap-1.5 rounded-[7px] bg-[var(--color-bg-pill)] px-3 py-1.5 text-[13px] font-medium text-[var(--color-text-secondary)]">
                  <span>bragpage.dev/vinit</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              </div>

              <div className="bp-card p-6">
                <div className="flex items-center justify-between">
                  <GitBranch
                    className="h-5 w-5 text-[var(--color-brand-accent)]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="rounded-full bg-[var(--color-cta-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-cta-tint-text)]">
                    Pro · Coming soon
                  </span>
                </div>
                <h3 className="mt-2.5 text-[18px] font-extrabold leading-[1.15] text-[var(--color-text-heading)]">
                  Export to GitHub
                </h3>
                <p className="mt-1.5 text-[15px] leading-[1.5] text-[var(--color-text-primary)]">
                  Push your portfolio as a clean, standalone codebase directly
                  to your own GitHub repo anytime.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Section 4 — "Designed for you" (Templates Card) */}
        <section
          id="templates"
          className="mx-auto mb-32 w-full max-w-[976px] px-6 md:mb-48"
        >
          <div className="max-w-[600px]">
            <h2 className="text-[28px] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--color-text-heading)] sm:text-[36px]">
              Designed for{" "}
              <span className="relative inline-block">
                you
                <SweepUnderline className="absolute -bottom-1.5 left-0 h-2.5 w-full" />
              </span>
            </h2>
            <p className="mt-3 text-[18px] font-medium leading-[1.35] text-[var(--color-text-primary)] text-pretty sm:text-[22px] sm:leading-[1.28]">
              Start from a template tailored to your discipline—then customize
              every section until it feels unmistakably yours.
            </p>
          </div>

          <div className="bp-card mt-10 p-8 sm:p-10">
            <div className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
              {TEMPLATE_PERSONAS.map((persona) => {
                const Icon = persona.icon;
                return (
                  <div key={persona.title}>
                    <MiniTemplateThumb variant={persona.key} />
                    <div className="flex items-center gap-2">
                      <Icon
                        className="h-4.5 w-4.5 text-[var(--color-brand-accent)]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <h3 className="text-[18px] font-extrabold leading-[1.15] text-[var(--color-text-heading)]">
                        {persona.title}
                      </h3>
                    </div>
                    <p className="mt-1.5 text-[15px] leading-[1.5] text-[var(--color-text-muted)]">
                      {persona.items}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4 border-t border-[var(--color-border-hairline)] pt-7">
              <a href="#hero-preview" className="bp-btn-dark">
                Preview templates live
              </a>
              <span className="text-[13.5px] text-[var(--color-text-muted)]">
                All 4 starter templates included free
              </span>
            </div>
          </div>
        </section>

        {/* 6. Final Conversion CTA */}
        <section className="relative mx-auto mb-32 w-full max-w-[976px] px-6 text-center md:mb-48">
          <ConfettiDashes
            side="left"
            className="pointer-events-none absolute top-14 left-4 hidden h-44 w-24 lg:block"
          />
          <ConfettiDashes
            side="right"
            className="pointer-events-none absolute top-14 right-4 hidden h-44 w-24 lg:block"
          />

          <div className="mx-auto max-w-[560px]">
            <CtaLaunchCrest />

            <h2 className="text-[30px] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--color-text-heading)] text-balance sm:text-[38px]">
              Build a stunning portfolio for free
            </h2>
            <p className="mt-3 text-[18px] font-medium leading-[1.4] text-[var(--color-text-primary)] text-pretty sm:text-[20px]">
              Pick a template, drop in your projects, and share your{" "}
              <span className="font-semibold text-[var(--color-text-heading)]">
                bragpage/username
              </span>{" "}
              link in minutes.
            </p>
            <div className="mt-7 flex flex-col items-center gap-2">
              <a href="#claim" className="bp-btn-primary">
                <span>Create your Bragpage</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="text-[13px] text-[var(--color-text-secondary)]">
                1 free portfolio · All templates included
              </p>
            </div>
          </div>
        </section>

        {/* 7. FAQ Accordion */}
        <FaqAccordion />
      </main>

      {/* 8. Clean 4-Column Footer */}
      <footer className="mx-auto w-full max-w-[976px] border-t border-[var(--color-border-hairline)] px-6 py-20">
        <div className="grid gap-10 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <a
              href="#"
              className="inline-flex items-baseline gap-0.5 font-[family-name:var(--font-wordmark)] text-[22px] font-extrabold tracking-[-0.03em] text-[var(--color-text-heading)]"
            >
              <span>bragpage</span>
              <span className="text-[var(--color-brand-accent)]">*</span>
            </a>
            <p className="mt-3 text-[14px] leading-[1.6] text-[var(--color-text-secondary)]">
              The simplest way for students &amp; professionals to showcase
              their work.
            </p>
            <p className="mt-4 text-[13px] text-[var(--color-text-muted)]">
              © 2026 Bragpage
            </p>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
              Product
            </h3>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-text-secondary)]">
              <li>
                <a href="#features" className="hover:text-[var(--color-text-primary)] hover:underline">
                  Features
                </a>
              </li>
              <li>
                <a href="#templates" className="hover:text-[var(--color-text-primary)] hover:underline">
                  Templates
                </a>
              </li>
              <li>
                <a href="#claim" className="hover:text-[var(--color-text-primary)] hover:underline">
                  Claim username
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[var(--color-text-primary)] hover:underline">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
              Templates
            </h3>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-text-secondary)]">
              <li>
                <a href="#templates" className="hover:text-[var(--color-text-primary)] hover:underline">
                  Developer
                </a>
              </li>
              <li>
                <a href="#templates" className="hover:text-[var(--color-text-primary)] hover:underline">
                  Designer
                </a>
              </li>
              <li>
                <a href="#templates" className="hover:text-[var(--color-text-primary)] hover:underline">
                  Student &amp; Fresher
                </a>
              </li>
              <li>
                <a href="#templates" className="hover:text-[var(--color-text-primary)] hover:underline">
                  General Professional
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
              Roadmap
            </h3>
            <ul className="mt-3 space-y-2 text-[15px] text-[var(--color-text-secondary)]">
              <li className="text-[var(--color-text-muted)]">Visual drag-and-drop editor</li>
              <li className="text-[var(--color-text-muted)]">GitHub contribution heatmap</li>
              <li className="text-[var(--color-text-muted)]">Export to GitHub (Pro)</li>
              <li className="text-[var(--color-text-muted)]">Custom domains</li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}
