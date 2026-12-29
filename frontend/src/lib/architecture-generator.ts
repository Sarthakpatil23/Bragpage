import {
  SECTION_REGISTRY,
  createEmptySlot,
  createFilledSection,
} from "@/components/portfolio/registry";
import type {
  ArchitectureId,
  NavLinkItem,
  PortfolioDocument,
  PortfolioLayout,
  PortfolioSection,
  SectionType,
  ThemeMode,
} from "@/types/portfolio";

export type PortfolioGoal = "proof" | "career" | "minimal";

export interface PersonaPreset {
  id: string;
  label: string;
  description: string;
  goal: PortfolioGoal;
  sections: SectionType[];
}

/**
 * Sections users choose from in Step 1.
 * `navigation` is intentionally supplied by the chosen architecture blueprint
 * (and remains swappable/removable inside Studio Editor).
 */
export const SELECTABLE_SECTION_TYPES: readonly SectionType[] = [
  "header",
  "hero",
  "experience",
  "projects",
  "oss",
  "activity",
  "skills",
  "blogs",
  "achievements",
  "education",
  "contact",
  "footer",
] as const;

export const DEFAULT_SELECTED_SECTIONS: SectionType[] = [
  "hero",
  "projects",
  "experience",
  "activity",
  "contact",
];

export const PERSONA_PRESETS: readonly PersonaPreset[] = [
  {
    id: "engineer",
    label: "Software Engineer",
    description: "Hero, experience, shipped projects, activity, and contact",
    goal: "proof",
    sections: ["hero", "activity", "projects", "experience", "skills", "contact"],
  },
  {
    id: "student",
    label: "Student / Fresher",
    description: "Projects, education, hackathon awards, skills, and contact",
    goal: "career",
    sections: [
      "hero",
      "education",
      "projects",
      "achievements",
      "skills",
      "activity",
      "contact",
    ],
  },
  {
    id: "oss-builder",
    label: "Open-Source Builder",
    description: "Compact showcase of selected work, merged PRs, and writing",
    goal: "minimal",
    sections: ["hero", "projects", "oss", "blogs", "activity", "contact"],
  },
  {
    id: "minimalist",
    label: "Minimalist",
    description: "Tight single-screen intro, featured work, and direct contact",
    goal: "minimal",
    sections: ["hero", "projects", "contact", "footer"],
  },
];

export const GOAL_OPTIONS: ReadonlyArray<{
  id: PortfolioGoal;
  label: string;
  description: string;
}> = [
  {
    id: "proof",
    label: "Show off projects & proof",
    description: "Lead with shipped work and coding activity",
  },
  {
    id: "career",
    label: "Land a role or internship",
    description: "Highlight experience and education first",
  },
  {
    id: "minimal",
    label: "Minimal personal home",
    description: "Compact scannable index with editorial framing",
  },
];

export interface BlueprintDocumentOptions {
  title: string;
  mode: ThemeMode;
  accentColor: string;
  brandLabel?: string;
}

export interface GeneratedBlueprint {
  id: Exclude<ArchitectureId, "custom">;
  name: string;
  tagline: string;
  summary: string;
  navVariant: "top-minimal" | "top-pill" | "floating-dock";
  navLabel: string;
  fontFamily: "inter" | "editorial";
  layout: PortfolioLayout;
  /** Content sections in this architecture's vertical order (excluding nav chrome) */
  orderedContentSections: SectionType[];
  /** Suggested default variant per section for one-click auto-fill in Studio */
  recommendedVariants: Partial<Record<SectionType, string>>;
  recommended: boolean;
  recommendedReason?: string;
  /** Builds a v2 PortfolioDocument with pre-placed shell/nav and empty content slots */
  buildEmptyDocument: (options: BlueprintDocumentOptions) => PortfolioDocument;
  /** Builds a personalized filled preview document showing how this architecture feels */
  buildPreviewDocument: (options: BlueprintDocumentOptions) => PortfolioDocument;
}

interface BlueprintTemplateSpec {
  id: Exclude<ArchitectureId, "custom">;
  name: string;
  tagline: string;
  summary: string;
  navVariant: "top-minimal" | "top-pill" | "floating-dock";
  navLabel: string;
  fontFamily: "inter" | "editorial";
  layout: PortfolioLayout;
  priorityOrder: readonly SectionType[];
  recommendedVariants: Partial<Record<SectionType, string>>;
}

const BLUEPRINT_SPECS: readonly BlueprintTemplateSpec[] = [
  {
    id: "open-builder",
    name: "Open Builder",
    tagline: "Proof-first · Flush top bar",
    summary:
      "Airy open margins with your activity and shipped projects placed right below your intro.",
    navVariant: "top-minimal",
    navLabel: "Flush top bar",
    fontFamily: "inter",
    layout: {
      architectureId: "open-builder",
      columnWidth: "standard",
      frameStyle: "open",
      dividerStyle: "space",
      backdropStyle: "solid",
    },
    priorityOrder: [
      "header",
      "hero",
      "activity",
      "projects",
      "oss",
      "experience",
      "education",
      "skills",
      "blogs",
      "achievements",
      "contact",
      "footer",
    ],
    recommendedVariants: {
      header: "fade-banner",
      hero: "inline-avatar",
      activity: "dual-heatmap",
      projects: "visual-cards",
      oss: "repo-cards",
      experience: "vertical-timeline",
      education: "academic-rows",
      skills: "icon-pills",
      blogs: "article-list",
      achievements: "award-cards",
      contact: "social-cta",
      footer: "minimal-bar",
    },
  },
  {
    id: "clean-career",
    name: "Clean Career",
    tagline: "Resume-first · Floating pill nav",
    summary:
      "Structured career flow with a centered pill navbar, crisp hairline dividers, and roles up top.",
    navVariant: "top-pill",
    navLabel: "Floating pill nav",
    fontFamily: "inter",
    layout: {
      architectureId: "clean-career",
      columnWidth: "standard",
      frameStyle: "open",
      dividerStyle: "line",
      backdropStyle: "solid",
    },
    priorityOrder: [
      "header",
      "hero",
      "experience",
      "education",
      "projects",
      "oss",
      "skills",
      "achievements",
      "activity",
      "blogs",
      "contact",
      "footer",
    ],
    recommendedVariants: {
      header: "framed-cover",
      hero: "profile-header",
      experience: "accordion-rows",
      education: "academic-rows",
      projects: "featured-stack",
      oss: "repo-cards",
      skills: "grouped-matrix",
      achievements: "award-cards",
      activity: "compact-stats",
      blogs: "editorial-cards",
      contact: "social-cta",
      footer: "minimal-bar",
    },
  },
  {
    id: "editorial-rails",
    name: "Editorial Rails",
    tagline: "Compact index · Guide rails & bottom dock",
    summary:
      "Narrow framed column with vertical guide rails, hatched bands, dithered margins, and a floating dock.",
    navVariant: "floating-dock",
    navLabel: "Floating bottom dock",
    fontFamily: "editorial",
    layout: {
      architectureId: "editorial-rails",
      columnWidth: "narrow",
      frameStyle: "rails",
      dividerStyle: "hatched",
      backdropStyle: "dither-night",
    },
    priorityOrder: [
      "header",
      "hero",
      "projects",
      "oss",
      "experience",
      "blogs",
      "activity",
      "skills",
      "achievements",
      "education",
      "contact",
      "footer",
    ],
    recommendedVariants: {
      header: "soft-edge",
      hero: "editorial-serif",
      projects: "minimal-rows",
      oss: "pr-ledger",
      experience: "accordion-rows",
      blogs: "article-list",
      activity: "compact-stats",
      skills: "icon-pills",
      achievements: "compact-honors",
      education: "minimal-line",
      contact: "minimal-inline",
      footer: "centered-note",
    },
  },
];

const NAV_LINK_PRIORITY: readonly SectionType[] = [
  "hero",
  "experience",
  "projects",
  "oss",
  "blogs",
  "activity",
  "contact",
];

function buildCappedNavLinks(orderedSections: SectionType[]): NavLinkItem[] {
  const chosen = new Set(orderedSections);
  const links: NavLinkItem[] = [];

  for (const type of NAV_LINK_PRIORITY) {
    if (!chosen.has(type)) continue;
    const def = SECTION_REGISTRY[type];
    links.push({
      label: type === "hero" ? "Home" : def.shortLabel,
      href: `#${def.anchorId}`,
    });
    if (links.length >= 5) break;
  }

  if (links.length === 0) {
    links.push({ label: "Home", href: "#top" });
  }
  return links;
}

function resolveRecommendedArchitecture(
  selected: Set<SectionType>,
  goal?: PortfolioGoal
): { id: Exclude<ArchitectureId, "custom">; reason: string } {
  if (goal === "career") {
    return {
      id: "clean-career",
      reason: "Best for highlighting experience and education upfront",
    };
  }
  if (goal === "minimal") {
    return {
      id: "editorial-rails",
      reason: "Best for a compact, scannable personal index",
    };
  }
  if (goal === "proof") {
    return {
      id: "open-builder",
      reason: "Best for leading with shipped projects and live activity",
    };
  }

  // Fallback heuristic based on selected section composition
  if (selected.has("oss") && selected.size <= 6) {
    return {
      id: "editorial-rails",
      reason: "Great match for compact project and open-source showcases",
    };
  }
  if (selected.has("experience") && !selected.has("activity")) {
    return {
      id: "clean-career",
      reason: "Great match for a career-first portfolio layout",
    };
  }
  return {
    id: "open-builder",
    reason: "Balanced single-column layout for builders",
  };
}

export function generateArchitectures(input: {
  selectedSections: SectionType[];
  goal?: PortfolioGoal;
}): GeneratedBlueprint[] {
  const uniqueSelected = new Set<SectionType>(
    input.selectedSections.filter((s) => s !== "navigation")
  );

  // Guarantee at least one content section if called with an empty list
  if (uniqueSelected.size === 0) {
    uniqueSelected.add("hero");
    uniqueSelected.add("projects");
  }

  const recommendation = resolveRecommendedArchitecture(
    uniqueSelected,
    input.goal
  );

  const blueprints: GeneratedBlueprint[] = BLUEPRINT_SPECS.map((spec) => {
    const orderedContentSections = spec.priorityOrder.filter((type) =>
      uniqueSelected.has(type)
    );
    const isRecommended = spec.id === recommendation.id;

    return {
      id: spec.id,
      name: spec.name,
      tagline: spec.tagline,
      summary: spec.summary,
      navVariant: spec.navVariant,
      navLabel: spec.navLabel,
      fontFamily: spec.fontFamily,
      layout: { ...spec.layout },
      orderedContentSections,
      recommendedVariants: { ...spec.recommendedVariants },
      recommended: isRecommended,
      recommendedReason: isRecommended ? recommendation.reason : undefined,

      buildEmptyDocument: (options: BlueprintDocumentOptions) => {
        const navLinks = buildCappedNavLinks(orderedContentSections);
        const sections: PortfolioSection[] = [];
        let order = 0;

        // Top nav variants sit at order 0; floating-dock sits at the end
        if (spec.navVariant !== "floating-dock") {
          sections.push(
            createFilledSection("navigation", spec.navVariant, order++, {
              props: {
                brandLabel: options.brandLabel || options.title,
                links: navLinks,
              },
            })
          );
        }

        for (const sectionType of orderedContentSections) {
          sections.push(createEmptySlot(sectionType, order++));
        }

        if (spec.navVariant === "floating-dock") {
          sections.push(
            createFilledSection("navigation", spec.navVariant, order++, {
              props: {
                brandLabel: options.brandLabel || options.title,
                links: navLinks,
              },
            })
          );
        }

        return {
          schemaVersion: 2,
          meta: {
            title: options.title.trim() || "Untitled Portfolio",
            description: `${options.title.trim() || "Personal portfolio"} built with Bragpage`,
          },
          theme: {
            preset: spec.id,
            mode: options.mode,
            accentColor: options.accentColor || "#6366f1",
            fontFamily: spec.fontFamily,
          },
          layout: { ...spec.layout },
          sections,
        };
      },

      buildPreviewDocument: (options: BlueprintDocumentOptions) => {
        const navLinks = buildCappedNavLinks(orderedContentSections);
        const displayName = (options.brandLabel || options.title || "Alex Rivera").trim();
        const initials = displayName
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0]?.toUpperCase() ?? "")
          .join("") || "BP";

        const sections: PortfolioSection[] = [];
        let order = 0;

        if (spec.navVariant !== "floating-dock") {
          sections.push(
            createFilledSection("navigation", spec.navVariant, order++, {
              props: {
                brandLabel: displayName,
                links: navLinks,
              },
            })
          );
        }

        for (const sectionType of orderedContentSections) {
          const variantId =
            spec.recommendedVariants[sectionType] ??
            SECTION_REGISTRY[sectionType].variants[0]?.id;
          if (!variantId) continue;

          if (sectionType === "hero") {
            sections.push(
              createFilledSection("hero", variantId, order++, {
                props: {
                  name: displayName,
                  avatarInitials: initials,
                },
              })
            );
          } else if (sectionType === "footer") {
            sections.push(
              createFilledSection("footer", variantId, order++, {
                props: {
                  leftText: `© ${new Date().getFullYear()} ${displayName}`,
                },
              })
            );
          } else {
            sections.push(createFilledSection(sectionType, variantId, order++));
          }
        }

        if (spec.navVariant === "floating-dock") {
          sections.push(
            createFilledSection("navigation", spec.navVariant, order++, {
              props: {
                brandLabel: displayName,
                links: navLinks,
              },
            })
          );
        }

        return {
          schemaVersion: 2,
          meta: {
            title: options.title.trim() || `${displayName} Portfolio`,
            description: `${displayName} personal portfolio`,
          },
          theme: {
            preset: spec.id,
            mode: options.mode,
            accentColor: options.accentColor || "#6366f1",
            fontFamily: spec.fontFamily,
          },
          layout: { ...spec.layout },
          sections,
        };
      },
    };
  });

  // Sort recommended blueprint first while keeping relative order of the remaining two
  return blueprints.sort((a, b) => Number(b.recommended) - Number(a.recommended));
}
