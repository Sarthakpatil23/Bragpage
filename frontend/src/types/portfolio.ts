import { z } from "zod";
import type {
  ActivityDayCell,
  VinitSocialPlatform,
} from "@/templates/vinit-developer";

/* -------------------------------------------------------------------------- */
/*  Core PortfolioDocument v2 Schemas (synced 1:1 with backend Pydantic)      */
/* -------------------------------------------------------------------------- */

export const SECTION_TYPES = [
  "navigation",
  "header",
  "hero",
  "about",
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

export const SectionTypeSchema = z.enum(SECTION_TYPES);
export const ThemeModeSchema = z.enum(["light", "dark"]);
export const ColumnWidthSchema = z.enum(["narrow", "standard", "wide"]);
export const FrameStyleSchema = z.enum(["open", "rails", "bordered"]);
export const DividerStyleSchema = z.enum(["space", "line", "hatched"]);
export const BackdropStyleSchema = z.enum([
  "solid",
  "dots",
  "grid",
  "crosshatch",
  "grain-glow",
  "dither-night",
]);
export const ArchitectureIdSchema = z.enum([
  "open-builder",
  "clean-career",
  "editorial-rails",
  "custom",
]);

export const PortfolioMetaSchema = z.object({
  title: z.string().max(120).default("My Portfolio"),
  description: z.string().max(300).default(""),
});

export const PortfolioThemeSchema = z.object({
  preset: z.string().max(64).default("minimal-dark"),
  mode: ThemeModeSchema.default("dark"),
  accentColor: z.string().max(32).default("#6366f1"),
  fontFamily: z.string().max(64).default("inter"),
});

export const PortfolioLayoutSchema = z.object({
  architectureId: ArchitectureIdSchema.default("open-builder"),
  columnWidth: ColumnWidthSchema.default("standard"),
  frameStyle: FrameStyleSchema.default("open"),
  dividerStyle: DividerStyleSchema.default("space"),
  backdropStyle: BackdropStyleSchema.default("solid"),
});

export const PortfolioSectionSchema = z.object({
  id: z.string().min(1).max(64),
  type: SectionTypeSchema,
  variant: z.string().min(1).max(64).nullable().default(null),
  visible: z.boolean().default(true),
  order: z.number().int().min(0).default(0),
  props: z.record(z.string(), z.unknown()).default({}),
  variantOptions: z.record(z.string(), z.unknown()).default({}),
});

export const PortfolioDocumentSchema = z.object({
  schemaVersion: z.number().int().min(1).default(2),
  meta: PortfolioMetaSchema,
  theme: PortfolioThemeSchema,
  layout: PortfolioLayoutSchema.nullable().optional(),
  sections: z.array(PortfolioSectionSchema),
});

export type SectionType = z.infer<typeof SectionTypeSchema>;
export type ThemeMode = z.infer<typeof ThemeModeSchema>;
export type ColumnWidth = z.infer<typeof ColumnWidthSchema>;
export type FrameStyle = z.infer<typeof FrameStyleSchema>;
export type DividerStyle = z.infer<typeof DividerStyleSchema>;
export type BackdropStyle = z.infer<typeof BackdropStyleSchema>;
export type ArchitectureId = z.infer<typeof ArchitectureIdSchema>;

export type PortfolioMeta = z.infer<typeof PortfolioMetaSchema>;
export type PortfolioTheme = z.infer<typeof PortfolioThemeSchema>;
export type PortfolioLayout = z.infer<typeof PortfolioLayoutSchema>;
export type PortfolioSection = z.infer<typeof PortfolioSectionSchema>;
export type PortfolioDocument = z.infer<typeof PortfolioDocumentSchema>;

export const DEFAULT_PORTFOLIO_LAYOUT: PortfolioLayout = {
  architectureId: "open-builder",
  columnWidth: "standard",
  frameStyle: "open",
  dividerStyle: "space",
  backdropStyle: "solid",
};

export function normalizePortfolioLayout(
  layout?: Partial<PortfolioLayout> | null
): PortfolioLayout {
  return {
    architectureId:
      layout?.architectureId ?? DEFAULT_PORTFOLIO_LAYOUT.architectureId,
    columnWidth: layout?.columnWidth ?? DEFAULT_PORTFOLIO_LAYOUT.columnWidth,
    frameStyle: layout?.frameStyle ?? DEFAULT_PORTFOLIO_LAYOUT.frameStyle,
    dividerStyle: layout?.dividerStyle ?? DEFAULT_PORTFOLIO_LAYOUT.dividerStyle,
    backdropStyle:
      layout?.backdropStyle ?? DEFAULT_PORTFOLIO_LAYOUT.backdropStyle,
  };
}

export function isEmptySlot(section: Pick<PortfolioSection, "variant">): boolean {
  return section.variant === null || section.variant === "";
}

export function isV2Document(
  doc: Record<string, unknown> | PortfolioDocument | null | undefined
): doc is PortfolioDocument {
  if (!doc || typeof doc !== "object") return false;
  return (doc as { schemaVersion?: unknown }).schemaVersion === 2;
}

/* -------------------------------------------------------------------------- */
/*  Canonical Per-Section Props (Shared Across All Variants for Lossless Swap)*/
/* -------------------------------------------------------------------------- */

export interface SocialLinkItem {
  platform: VinitSocialPlatform;
  label: string;
  href: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
}

export interface NavigationSectionProps {
  brandLabel?: string;
  links: NavLinkItem[];
  dockSocials?: SocialLinkItem[];
}

export interface HeaderSectionProps {
  imageUrl?: string;
  alt?: string;
  caption?: string;
  height?: "sm" | "md" | "lg";
  accentFrom?: string;
  accentTo?: string;
}

export interface HeroSectionProps {
  greeting: string;
  name: string;
  headline: string;
  subline?: string;
  bio: string[];
  avatarUrl?: string;
  avatarInitials: string;
  location?: string;
  ctaLabel?: string;
  ctaHref?: string;
  socials: SocialLinkItem[];
}

export interface AboutSectionProps {
  heading: string;
  paragraphs: string[];
  facts: Array<{ label: string; value: string }>;
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  period: string;
  location?: string;
  logoUrl?: string;
  companyUrl?: string;
  summary?: string;
  bullets: string[];
  tags?: string[];
}

export interface ExperienceSectionProps {
  heading: string;
  items: ExperienceItem[];
}

export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  year?: string;
  badge?: string;
  repoHref?: string;
  liveHref?: string;
  imageSrc?: string;
  accentFrom?: string;
  accentTo?: string;
  stack: string[];
}

export interface ProjectsSectionProps {
  heading: string;
  items: ProjectItem[];
}

export interface OssItem {
  id: string;
  repo: string;
  org?: string;
  prNumber?: string;
  title?: string;
  status: "merged" | "open" | "maintainer";
  href: string;
  language?: string;
  stars?: number;
  iconUrl?: string;
}

export interface OssSectionProps {
  heading: string;
  items: OssItem[];
}

export interface ActivitySectionProps {
  heading: string;
  githubUsername?: string;
  githubUrl?: string;
  githubTotal: number;
  githubWeeks?: ActivityDayCell[][];
  githubSyncedAt?: string;
  leetcodeUsername?: string;
  leetcodeUrl?: string;
  leetcodeTotal: number;
  leetcodeWeeks?: ActivityDayCell[][];
  leetcodeSyncedAt?: string;
  yearLabel: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface SkillsSectionProps {
  heading: string;
  items: string[];
  groups: SkillGroup[];
}

export interface BlogItem {
  id: string;
  title: string;
  description: string;
  date?: string;
  readTime: string;
  tag?: string;
  href: string;
}

export interface BlogsSectionProps {
  heading: string;
  items: BlogItem[];
}

export interface AchievementItem {
  id: string;
  award: string;
  title: string;
  location?: string;
  year: string;
  highlight?: string;
  description?: string;
  certificateUrl?: string;
}

export interface AchievementsSectionProps {
  heading: string;
  items: AchievementItem[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field?: string;
  period: string;
  location?: string;
  grade?: string;
  logoUrl?: string;
  highlights?: string[];
}

export interface EducationSectionProps {
  heading: string;
  items: EducationItem[];
}

export interface ContactSectionProps {
  heading: string;
  body: string;
  email: string;
  ctaLabel: string;
  ctaHref?: string;
  availability?: string;
  socials: SocialLinkItem[];
}

export interface FooterSectionProps {
  leftText: string;
  rightText?: string;
  showBuiltWith?: boolean;
}

export interface SectionPropsMap {
  navigation: NavigationSectionProps;
  header: HeaderSectionProps;
  hero: HeroSectionProps;
  about: AboutSectionProps;
  experience: ExperienceSectionProps;
  projects: ProjectsSectionProps;
  oss: OssSectionProps;
  activity: ActivitySectionProps;
  skills: SkillsSectionProps;
  blogs: BlogsSectionProps;
  achievements: AchievementsSectionProps;
  education: EducationSectionProps;
  contact: ContactSectionProps;
  footer: FooterSectionProps;
}
