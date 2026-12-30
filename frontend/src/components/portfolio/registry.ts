import React from "react";
import type {
  PortfolioLayout,
  PortfolioSection,
  PortfolioTheme,
  SectionPropsMap,
  SectionType,
} from "@/types/portfolio";

export type SectionCategory = "essentials" | "work" | "extras";
export type VariantDensity = "compact" | "balanced" | "rich";
export type SectionRenderMode = "public" | "editor";

/**
 * Pure, export-ready props contract passed to every portfolio section variant.
 * Components implementing this contract must NEVER import editor stores or
 * platform APIs so they can be bundled cleanly for standalone GitHub export.
 */
export interface SectionComponentProps<
  TType extends SectionType = SectionType,
> {
  sectionId: string;
  props: SectionPropsMap[TType];
  variantOptions: Record<string, unknown>;
  theme: PortfolioTheme;
  layout: PortfolioLayout;
  mode: SectionRenderMode;
  onToggleThemeMode?: () => void;
}

export interface VariantDefinition<TType extends SectionType = SectionType> {
  id: string;
  sectionType: TType;
  label: string;
  description: string;
  density: VariantDensity;
  /** Optional custom mini-wireframe thumbnail component for pickers */
  thumbnail?: React.ComponentType<{ className?: string }>;
  /** Pure React component rendering this variant (attached in Phase 2+) */
  component?: React.ComponentType<SectionComponentProps<TType>>;
  defaultVariantOptions?: Record<string, unknown>;
}

export interface SectionDefinition<TType extends SectionType = SectionType> {
  type: TType;
  label: string;
  shortLabel: string;
  description: string;
  category: SectionCategory;
  anchorId: string;
  allowMultiple: boolean;
  recommendedByDefault: boolean;
  /** Hides legacy/merged section types from new-section pickers */
  hiddenFromCatalog?: boolean;
  /** Clean blank-canvas props used when the user builds from scratch (zero fake info) */
  defaultEmptyProps: () => SectionPropsMap[TType];
  /** Demo props reserved strictly for pre-filled template previews */
  defaultSampleProps: () => SectionPropsMap[TType];
  variants: VariantDefinition<TType>[];
}

/* -------------------------------------------------------------------------- */
/*  Clean Blank-Canvas Factories (Zero Fake User Info for Build From Scratch) */
/* -------------------------------------------------------------------------- */

function emptyNavigationProps(): SectionPropsMap["navigation"] {
  return {
    brandLabel: "",
    links: [],
    dockSocials: [],
  };
}

function emptyHeaderProps(): SectionPropsMap["header"] {
  return {
    imageUrl: "",
    alt: "",
    caption: "",
    height: "md",
  };
}

function emptyHeroProps(): SectionPropsMap["hero"] {
  return {
    greeting: "",
    name: "",
    headline: "",
    subline: "",
    bio: [],
    avatarUrl: "",
    avatarInitials: "",
    location: "",
    ctaLabel: "",
    ctaHref: "",
    socials: [],
  };
}

function emptyAboutProps(): SectionPropsMap["about"] {
  return {
    heading: "About",
    paragraphs: [],
    facts: [],
  };
}

function emptyExperienceProps(): SectionPropsMap["experience"] {
  return {
    heading: "Experience",
    items: [],
  };
}

function emptyProjectsProps(): SectionPropsMap["projects"] {
  return {
    heading: "Projects",
    items: [],
  };
}

function emptyOssProps(): SectionPropsMap["oss"] {
  return {
    heading: "Open Source",
    items: [],
  };
}

function emptyActivityProps(): SectionPropsMap["activity"] {
  return {
    heading: "Activity",
    githubTotal: 0,
    leetcodeTotal: 0,
    yearLabel: "",
  };
}

function emptySkillsProps(): SectionPropsMap["skills"] {
  return {
    heading: "Tech Stack",
    items: [],
    groups: [],
  };
}

function emptyBlogsProps(): SectionPropsMap["blogs"] {
  return {
    heading: "Writing",
    items: [],
  };
}

function emptyAchievementsProps(): SectionPropsMap["achievements"] {
  return {
    heading: "Achievements",
    items: [],
  };
}

function emptyEducationProps(): SectionPropsMap["education"] {
  return {
    heading: "Education",
    items: [],
  };
}

function emptyContactProps(): SectionPropsMap["contact"] {
  return {
    heading: "Contact",
    body: "",
    email: "",
    ctaLabel: "",
    ctaHref: "",
    availability: "",
    socials: [],
  };
}

function emptyFooterProps(): SectionPropsMap["footer"] {
  return {
    leftText: "",
    rightText: "",
    showBuiltWith: false,
  };
}

/* -------------------------------------------------------------------------- */
/*  Canonical Sample Data Factories (For Pre-Filled Templates Only)           */
/* -------------------------------------------------------------------------- */

function sampleNavigationProps(): SectionPropsMap["navigation"] {
  return {
    brandLabel: "Alex Rivera",
    links: [
      { label: "Home", href: "#hero" },
      { label: "Experience", href: "#experience" },
      { label: "Projects", href: "#projects" },
      { label: "Writing", href: "#blogs" },
    ],
    dockSocials: [
      { platform: "github", label: "GitHub", href: "https://github.com" },
      { platform: "x", label: "X", href: "https://x.com" },
      { platform: "linkedin", label: "LinkedIn", href: "https://linkedin.com" },
      { platform: "email", label: "Email", href: "mailto:hello@example.com" },
    ],
  };
}

function sampleHeaderProps(): SectionPropsMap["header"] {
  return {
    imageUrl: "",
    alt: "Portfolio cover header artwork",
    caption: "",
    height: "md",
  };
}

function sampleHeroProps(): SectionPropsMap["hero"] {
  return {
    greeting: "Hey, I'm",
    name: "Alex Rivera",
    headline: "Full-Stack Software Engineer",
    subline: "22 · Building developer tools & web products",
    bio: [
      "I build fast, reliable products end-to-end — from database design and clean APIs up to responsive interfaces that feel effortless to use.",
      "Currently focused on TypeScript, Next.js, Python, and distributed systems.",
    ],
    avatarInitials: "AR",
    location: "Bengaluru, India",
    ctaLabel: "Let's talk",
    ctaHref: "#contact",
    socials: [
      { platform: "github", label: "GitHub", href: "https://github.com" },
      { platform: "linkedin", label: "LinkedIn", href: "https://linkedin.com" },
      { platform: "x", label: "X", href: "https://x.com" },
      { platform: "email", label: "Email", href: "mailto:hello@example.com" },
    ],
  };
}

function sampleAboutProps(): SectionPropsMap["about"] {
  return {
    heading: "About",
    paragraphs: [
      "I enjoy working at the intersection of systems engineering and product craft — turning messy workflows into crisp, dependable software.",
      "Outside of work, I contribute to open-source tooling, write technical notes, and mentor student developers.",
    ],
    facts: [
      { label: "Based in", value: "Bengaluru, India" },
      { label: "Focus", value: "Product & Systems" },
      { label: "Availability", value: "Open to roles" },
    ],
  };
}

function sampleExperienceProps(): SectionPropsMap["experience"] {
  return {
    heading: "Experience",
    items: [
      {
        id: "exp_1",
        company: "Acme Labs",
        role: "Founding Engineer",
        period: "Jun 2025 – Present",
        location: "Remote",
        summary: "Owned the core web application, API pipeline, and deployment infrastructure.",
        bullets: [
          "Architected a real-time collaborative editor serving 12k+ monthly active users.",
          "Cut p95 API latency by 48% through Postgres indexing and edge caching.",
        ],
        tags: ["TypeScript", "Next.js", "FastAPI", "Postgres"],
      },
      {
        id: "exp_2",
        company: "Northstar Cloud",
        role: "Software Engineering Intern",
        period: "Jan 2025 – May 2025",
        location: "Hybrid",
        summary: "Built developer telemetry dashboards and CLI tooling.",
        bullets: [
          "Shipped a zero-config CLI plugin adopted by 400+ internal engineers.",
          "Improved CI test execution time by 35% via parallelized fixtures.",
        ],
        tags: ["React", "Python", "Docker"],
      },
    ],
  };
}

function sampleProjectsProps(): SectionPropsMap["projects"] {
  return {
    heading: "Selected Projects",
    items: [
      {
        id: "proj_1",
        title: "PulseDB",
        description:
          "Lightweight visual query profiler and schema explorer for PostgreSQL databases.",
        year: "2026",
        badge: "Featured",
        repoHref: "https://github.com",
        liveHref: "https://example.com",
        accentFrom: "#312e81",
        accentTo: "#0f172a",
        stack: ["TypeScript", "Next.js", "PostgreSQL"],
      },
      {
        id: "proj_2",
        title: "TraceKit",
        description:
          "Zero-dependency structured logger and flamegraph viewer for FastAPI microservices.",
        year: "2025",
        repoHref: "https://github.com",
        accentFrom: "#064e3b",
        accentTo: "#09090b",
        stack: ["Python", "FastAPI", "React"],
      },
    ],
  };
}

function sampleOssProps(): SectionPropsMap["oss"] {
  return {
    heading: "Open Source",
    items: [
      {
        id: "oss_1",
        repo: "apache/datafusion",
        org: "apache",
        prNumber: "#14820",
        title: "Optimize predicate pushdown for nested parquet structs",
        status: "merged",
        href: "https://github.com",
        language: "Rust",
        stars: 6800,
      },
      {
        id: "oss_2",
        repo: "tiangolo/fastapi",
        org: "tiangolo",
        prNumber: "#11904",
        title: "Improve OpenAPI schema serialization for nullable aliases",
        status: "merged",
        href: "https://github.com",
        language: "Python",
        stars: 82000,
      },
      {
        id: "oss_3",
        repo: "tursodatabase/libsql",
        org: "tursodatabase",
        prNumber: "#1787",
        title: "Add batch transaction retry helper in TypeScript SDK",
        status: "merged",
        href: "https://github.com",
        language: "TypeScript",
        stars: 13500,
      },
    ],
  };
}

function sampleActivityProps(): SectionPropsMap["activity"] {
  return {
    heading: "Activity",
    githubTotal: 631,
    leetcodeTotal: 284,
    yearLabel: "2025–26",
  };
}

function sampleSkillsProps(): SectionPropsMap["skills"] {
  return {
    heading: "Tech Stack",
    items: [
      "TypeScript",
      "React",
      "Next.js",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Docker",
      "Tailwind CSS",
    ],
    groups: [
      { category: "Languages", items: ["TypeScript", "Python", "SQL", "Go"] },
      {
        category: "Frontend",
        items: ["React", "Next.js", "Tailwind CSS", "HTML/CSS"],
      },
      {
        category: "Backend & Infra",
        items: ["FastAPI", "PostgreSQL", "Redis", "Docker", "Cloudflare"],
      },
    ],
  };
}

function sampleBlogsProps(): SectionPropsMap["blogs"] {
  return {
    heading: "Writing",
    items: [
      {
        id: "blog_1",
        title: "Designing fast JSONB schemas in Postgres without losing flexibility",
        description:
          "Practical indexing and validation patterns when storing structured documents alongside relational tables.",
        date: "Oct 2026",
        readTime: "6 min read",
        tag: "Databases",
        href: "https://example.com",
      },
      {
        id: "blog_2",
        title: "Why container queries changed how I build modular React components",
        description:
          "Moving away from viewport breakpoints so UI primitives adapt cleanly anywhere they are dropped.",
        date: "Aug 2026",
        readTime: "4 min read",
        tag: "Frontend",
        href: "https://example.com",
      },
    ],
  };
}

function sampleAchievementsProps(): SectionPropsMap["achievements"] {
  return {
    heading: "Achievements",
    items: [
      {
        id: "ach_1",
        award: "1st Place",
        title: "Smart India Hackathon — Developer Tooling Track",
        location: "Pune",
        year: "2026",
        highlight: "Out of 320+ finalist teams",
        description:
          "Built an automated accessibility & performance profiler for web apps in 36 hours.",
      },
      {
        id: "ach_2",
        award: "Finalist",
        title: "ETHGlobal Campus Buildathon",
        location: "Remote",
        year: "2025",
        highlight: "Top 10 Overall",
        description:
          "Shipped a verifiable developer credential registry with zero-knowledge proofs.",
      },
    ],
  };
}

function sampleEducationProps(): SectionPropsMap["education"] {
  return {
    heading: "Education",
    items: [
      {
        id: "edu_1",
        institution: "Pune Institute of Computer Technology",
        degree: "B.E. in Computer Engineering",
        field: "Computer Science",
        period: "2022 – 2026",
        location: "Pune, India",
        grade: "CGPA 9.1 / 10",
        highlights: [
          "Core coursework: Operating Systems, Database Internals, Distributed Systems",
        ],
      },
    ],
  };
}

function sampleContactProps(): SectionPropsMap["contact"] {
  return {
    heading: "Get in touch",
    body: "Want to build something together or hiring for full-stack roles? Reach out anytime.",
    email: "hello@example.com",
    ctaLabel: "Say hello",
    ctaHref: "mailto:hello@example.com",
    availability: "Open to full-time & internship opportunities",
    socials: [
      { platform: "github", label: "GitHub", href: "https://github.com" },
      { platform: "linkedin", label: "LinkedIn", href: "https://linkedin.com" },
      { platform: "x", label: "X", href: "https://x.com" },
      { platform: "email", label: "Email", href: "mailto:hello@example.com" },
    ],
  };
}

function sampleFooterProps(): SectionPropsMap["footer"] {
  return {
    leftText: "© 2026 Alex Rivera",
    rightText: "Crafted with care",
    showBuiltWith: true,
  };
}

/* -------------------------------------------------------------------------- */
/*  Declarative Section & Variant Registry (13 Sections · 29 Starter Variants)*/
/* -------------------------------------------------------------------------- */

export const SECTION_REGISTRY: {
  [K in SectionType]: SectionDefinition<K>;
} = {
  navigation: {
    type: "navigation",
    label: "Navigation",
    shortLabel: "Nav",
    description: "Top navigation bar, floating pill menu, or bottom icon dock.",
    category: "essentials",
    anchorId: "top",
    allowMultiple: false,
    recommendedByDefault: true,
    defaultEmptyProps: emptyNavigationProps,
    defaultSampleProps: sampleNavigationProps,
    variants: [
      {
        id: "top-minimal",
        sectionType: "navigation",
        label: "Minimal Top Bar",
        description: "Flush inline links with right-aligned theme toggle",
        density: "compact",
        defaultVariantOptions: { showThemeToggle: true },
      },
      {
        id: "top-pill",
        sectionType: "navigation",
        label: "Floating Pill",
        description: "Centered glass pill navbar with active indicator",
        density: "balanced",
        defaultVariantOptions: { showThemeToggle: true, sticky: true },
      },
      {
        id: "floating-dock",
        sectionType: "navigation",
        label: "Floating Bottom Dock",
        description: "Sticky centered icon dock pinned at the bottom",
        density: "compact",
        defaultVariantOptions: { showThemeToggle: true },
      },
    ],
  },

  header: {
    type: "header",
    label: "Header Banner",
    shortLabel: "Header",
    description: "Visual cover artwork or banner sitting right above your intro.",
    category: "essentials",
    anchorId: "header",
    allowMultiple: false,
    recommendedByDefault: false,
    defaultEmptyProps: emptyHeaderProps,
    defaultSampleProps: sampleHeaderProps,
    variants: [
      {
        id: "fade-banner",
        sectionType: "header",
        label: "Fade Banner",
        description: "Wide cover image dissolving smoothly into the canvas below",
        density: "balanced",
      },
      {
        id: "soft-edge",
        sectionType: "header",
        label: "Soft-Edge Vignette",
        description: "Scenic banner with softly feathered edges on all four sides",
        density: "balanced",
      },
      {
        id: "framed-cover",
        sectionType: "header",
        label: "Framed Cover",
        description: "Clean full-width rounded banner with a crisp hairline frame",
        density: "compact",
      },
    ],
  },

  hero: {
    type: "hero",
    label: "Hero / Intro",
    shortLabel: "Hero",
    description: "Your name, avatar, short bio, primary CTA, and social links.",
    category: "essentials",
    anchorId: "hero",
    allowMultiple: false,
    recommendedByDefault: true,
    defaultEmptyProps: emptyHeroProps,
    defaultSampleProps: sampleHeroProps,
    variants: [
      {
        id: "inline-avatar",
        sectionType: "hero",
        label: "Inline Avatar",
        description: "Bold greeting with inline tilted avatar and social row",
        density: "balanced",
      },
      {
        id: "profile-header",
        sectionType: "hero",
        label: "Profile Header",
        description: "Circular avatar beside name, role meta, and compact bio",
        density: "balanced",
      },
      {
        id: "editorial-serif",
        sectionType: "hero",
        label: "Editorial Serif",
        description: "Small emblem above serif headline and concise intro",
        density: "compact",
      },
    ],
  },

  about: {
    type: "about",
    label: "About",
    shortLabel: "About",
    description: "Extended story, background notes, and quick personal facts.",
    category: "essentials",
    anchorId: "about",
    allowMultiple: false,
    recommendedByDefault: false,
    hiddenFromCatalog: true,
    defaultEmptyProps: emptyAboutProps,
    defaultSampleProps: sampleAboutProps,
    variants: [
      {
        id: "prose-story",
        sectionType: "about",
        label: "Prose Story",
        description: "Clean editorial paragraphs for deeper narrative",
        density: "balanced",
      },
      {
        id: "facts-grid",
        sectionType: "about",
        label: "Quick Facts Grid",
        description: "Short intro paired with scannable key-value facts",
        density: "compact",
      },
    ],
  },

  experience: {
    type: "experience",
    label: "Experience",
    shortLabel: "Experience",
    description: "Work history, internships, freelance roles, and impact bullets.",
    category: "work",
    anchorId: "experience",
    allowMultiple: false,
    recommendedByDefault: true,
    defaultEmptyProps: emptyExperienceProps,
    defaultSampleProps: sampleExperienceProps,
    variants: [
      {
        id: "accordion-rows",
        sectionType: "experience",
        label: "Accordion Rows",
        description: "Clean company/role rows with expandable details",
        density: "compact",
        defaultVariantOptions: { defaultExpandedFirst: true },
      },
      {
        id: "vertical-timeline",
        sectionType: "experience",
        label: "Vertical Timeline",
        description: "Connected timeline rail with periods and impact bullets",
        density: "rich",
      },
    ],
  },

  projects: {
    type: "projects",
    label: "Projects",
    shortLabel: "Projects",
    description: "Highlight shipped products, side projects, demos, and repos.",
    category: "work",
    anchorId: "projects",
    allowMultiple: true,
    recommendedByDefault: true,
    defaultEmptyProps: emptyProjectsProps,
    defaultSampleProps: sampleProjectsProps,
    variants: [
      {
        id: "visual-cards",
        sectionType: "projects",
        label: "Visual Cards",
        description: "2-column cards with cover preview, summary, and stack tags",
        density: "rich",
        defaultVariantOptions: { showStack: true },
      },
      {
        id: "minimal-rows",
        sectionType: "projects",
        label: "Minimal Index Rows",
        description: "Scannable project title and right-aligned year rows",
        density: "compact",
        defaultVariantOptions: { showYear: true },
      },
      {
        id: "featured-stack",
        sectionType: "projects",
        label: "Featured Stack",
        description: "Single-column horizontal cards for deeper storytelling",
        density: "balanced",
        defaultVariantOptions: { showStack: true },
      },
    ],
  },

  oss: {
    type: "oss",
    label: "Open Source",
    shortLabel: "OSS",
    description: "Merged pull requests, maintained repositories, and community work.",
    category: "work",
    anchorId: "oss",
    allowMultiple: false,
    recommendedByDefault: false,
    defaultEmptyProps: emptyOssProps,
    defaultSampleProps: sampleOssProps,
    variants: [
      {
        id: "pr-ledger",
        sectionType: "oss",
        label: "PR Ledger",
        description: "Repo name with right-aligned #PR number and Merged status",
        density: "compact",
      },
      {
        id: "repo-cards",
        sectionType: "oss",
        label: "Repo Cards",
        description: "2-column repository cards with language and star counts",
        density: "balanced",
      },
    ],
  },

  activity: {
    type: "activity",
    label: "Coding Activity",
    shortLabel: "Activity",
    description: "Live GitHub & LeetCode contribution heatmaps and stats.",
    category: "work",
    anchorId: "activity",
    allowMultiple: false,
    recommendedByDefault: true,
    defaultEmptyProps: emptyActivityProps,
    defaultSampleProps: sampleActivityProps,
    variants: [
      {
        id: "dual-heatmap",
        sectionType: "activity",
        label: "Dual Heatmap",
        description: "Tabbed GitHub / LeetCode 52-week contribution calendar",
        density: "balanced",
      },
      {
        id: "compact-stats",
        sectionType: "activity",
        label: "Compact Stats Bar",
        description: "Sleek 3-metric summary strip with contribution spark-grid",
        density: "compact",
      },
    ],
  },

  skills: {
    type: "skills",
    label: "Tech Stack",
    shortLabel: "Skills",
    description: "Languages, frameworks, databases, and tools you work with.",
    category: "extras",
    anchorId: "skills",
    allowMultiple: false,
    recommendedByDefault: false,
    defaultEmptyProps: emptySkillsProps,
    defaultSampleProps: sampleSkillsProps,
    variants: [
      {
        id: "icon-pills",
        sectionType: "skills",
        label: "Icon Pills",
        description: "Compact inline badges paired with crisp tech icons",
        density: "compact",
      },
      {
        id: "grouped-matrix",
        sectionType: "skills",
        label: "Grouped Matrix",
        description: "Categorized rows for languages, frameworks, and infra",
        density: "balanced",
      },
    ],
  },

  blogs: {
    type: "blogs",
    label: "Blogs / Writing",
    shortLabel: "Writing",
    description: "Articles, engineering notes, newsletters, and case studies.",
    category: "extras",
    anchorId: "blogs",
    allowMultiple: false,
    recommendedByDefault: false,
    defaultEmptyProps: emptyBlogsProps,
    defaultSampleProps: sampleBlogsProps,
    variants: [
      {
        id: "article-list",
        sectionType: "blogs",
        label: "Article List",
        description: "Stacked writing rows with read time and summary",
        density: "compact",
      },
      {
        id: "editorial-cards",
        sectionType: "blogs",
        label: "Editorial Cards",
        description: "2-column writing cards with category tags",
        density: "balanced",
      },
    ],
  },

  achievements: {
    type: "achievements",
    label: "Achievements",
    shortLabel: "Awards",
    description: "Hackathon wins, honors, scholarships, and certifications.",
    category: "extras",
    anchorId: "achievements",
    allowMultiple: false,
    recommendedByDefault: false,
    defaultEmptyProps: emptyAchievementsProps,
    defaultSampleProps: sampleAchievementsProps,
    variants: [
      {
        id: "award-cards",
        sectionType: "achievements",
        label: "Award Cards",
        description: "Highlighted award badges with event details and links",
        density: "balanced",
      },
      {
        id: "compact-honors",
        sectionType: "achievements",
        label: "Compact Honors",
        description: "Single-line scannable list of awards and years",
        density: "compact",
      },
    ],
  },

  education: {
    type: "education",
    label: "Education",
    shortLabel: "Education",
    description: "Degrees, universities, graduation years, and coursework.",
    category: "extras",
    anchorId: "education",
    allowMultiple: false,
    recommendedByDefault: false,
    defaultEmptyProps: emptyEducationProps,
    defaultSampleProps: sampleEducationProps,
    variants: [
      {
        id: "academic-rows",
        sectionType: "education",
        label: "Academic Rows",
        description: "Structured institution rows with degree, dates, and GPA",
        density: "balanced",
      },
      {
        id: "minimal-line",
        sectionType: "education",
        label: "Minimal Line",
        description: "Ultra-compact 1–2 line degree summary",
        density: "compact",
      },
    ],
  },

  contact: {
    type: "contact",
    label: "Contact",
    shortLabel: "Contact",
    description: "Direct email, booking link, availability note, and socials.",
    category: "essentials",
    anchorId: "contact",
    allowMultiple: false,
    recommendedByDefault: true,
    defaultEmptyProps: emptyContactProps,
    defaultSampleProps: sampleContactProps,
    variants: [
      {
        id: "social-cta",
        sectionType: "contact",
        label: "Social CTA",
        description: "Availability note, primary CTA button, and social links",
        density: "balanced",
      },
      {
        id: "minimal-inline",
        sectionType: "contact",
        label: "Minimal Inline",
        description: "Clean one-line outreach prompt with copy-email action",
        density: "compact",
      },
    ],
  },

  footer: {
    type: "footer",
    label: "Footer",
    shortLabel: "Footer",
    description: "Quiet closing bar with copyright and subtle colophon.",
    category: "essentials",
    anchorId: "footer",
    allowMultiple: false,
    recommendedByDefault: false,
    defaultEmptyProps: emptyFooterProps,
    defaultSampleProps: sampleFooterProps,
    variants: [
      {
        id: "minimal-bar",
        sectionType: "footer",
        label: "Minimal Bar",
        description: "Split left copyright and right status or credit line",
        density: "compact",
      },
      {
        id: "centered-note",
        sectionType: "footer",
        label: "Centered Colophon",
        description: "Single centered closing note",
        density: "compact",
      },
    ],
  },
};

/* -------------------------------------------------------------------------- */
/*  Registry Lookup & Factory Helpers                                         */
/* -------------------------------------------------------------------------- */

export function getSectionDefinition<TType extends SectionType>(
  type: TType
): SectionDefinition<TType> {
  return SECTION_REGISTRY[type];
}

export function listSectionDefinitions(
  category?: SectionCategory
): SectionDefinition<SectionType>[] {
  const all = (
    Object.values(SECTION_REGISTRY) as SectionDefinition<SectionType>[]
  ).filter((def) => !def.hiddenFromCatalog);
  return category ? all.filter((def) => def.category === category) : all;
}

export function listVariantsForSection<TType extends SectionType>(
  type: TType
): VariantDefinition<TType>[] {
  return SECTION_REGISTRY[type].variants;
}

export function getVariantDefinition<TType extends SectionType>(
  type: TType,
  variantId: string | null | undefined
): VariantDefinition<TType> | undefined {
  if (!variantId) return undefined;
  return SECTION_REGISTRY[type].variants.find((v) => v.id === variantId);
}

/**
 * Attaches a React render component to an existing registered variant
 * (or appends a new variant) so Phase 2+ modules can cleanly register UI
 * implementations without circular imports.
 */
export function registerVariantComponent<TType extends SectionType>(
  type: TType,
  variantId: string,
  component: React.ComponentType<SectionComponentProps<TType>>,
  thumbnail?: React.ComponentType<{ className?: string }>
): void {
  const def = SECTION_REGISTRY[type];
  const existing = def.variants.find((v) => v.id === variantId);
  if (existing) {
    existing.component = component;
    if (thumbnail) existing.thumbnail = thumbnail;
  }
}

export function generateSectionId(type: SectionType): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `sec_${type}_${rand}`;
}

export function createEmptySlot(
  type: SectionType,
  order: number,
  id?: string
): PortfolioSection {
  return {
    id: id ?? generateSectionId(type),
    type,
    variant: null,
    visible: true,
    order,
    props: {},
    variantOptions: {},
  };
}

export function createFilledSection<TType extends SectionType>(
  type: TType,
  variantId: string,
  order: number,
  overrides?: {
    id?: string;
    props?: Partial<SectionPropsMap[TType]>;
    variantOptions?: Record<string, unknown>;
    visible?: boolean;
    /** Opt-in to demo sample copy (pre-filled templates only). Defaults to clean empty props. */
    useSampleData?: boolean;
  }
): PortfolioSection {
  const def = SECTION_REGISTRY[type];
  const variantDef = getVariantDefinition(type, variantId);
  const baseProps = overrides?.useSampleData
    ? def.defaultSampleProps()
    : def.defaultEmptyProps();
  return {
    id: overrides?.id ?? generateSectionId(type),
    type,
    variant: variantId,
    visible: overrides?.visible ?? true,
    order,
    props: {
      ...(baseProps as unknown as Record<string, unknown>),
      ...((overrides?.props ?? {}) as Record<string, unknown>),
    },
    variantOptions: {
      ...(variantDef?.defaultVariantOptions ?? {}),
      ...(overrides?.variantOptions ?? {}),
    },
  };
}
