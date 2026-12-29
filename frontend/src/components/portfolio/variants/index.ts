import { registerVariantComponent } from "@/components/portfolio/registry";
import {
  ActivityCompactStats,
  ActivityDualHeatmap,
  SkillsGroupedMatrix,
  SkillsIconPills,
} from "@/components/portfolio/variants/activity-skills";
import {
  ContactMinimalInline,
  ContactSocialCta,
  FooterCenteredNote,
  FooterMinimalBar,
} from "@/components/portfolio/variants/closing";
import {
  AchievementsAwardCards,
  AchievementsCompactHonors,
  BlogsArticleList,
  BlogsEditorialCards,
  EducationAcademicRows,
  EducationMinimalLine,
} from "@/components/portfolio/variants/extras";
import {
  HeaderFadeBanner,
  HeaderFramedCover,
  HeaderSoftEdge,
} from "@/components/portfolio/variants/header";
import {
  AboutFactsGrid,
  AboutProseStory,
  HeroEditorialSerif,
  HeroInlineAvatar,
  HeroProfileHeader,
} from "@/components/portfolio/variants/hero-about";
import {
  NavigationFloatingDock,
  NavigationTopMinimal,
  NavigationTopPill,
} from "@/components/portfolio/variants/navigation";
import {
  ExperienceAccordionRows,
  ExperienceVerticalTimeline,
  OssPrLedger,
  OssRepoCards,
  ProjectsFeaturedStack,
  ProjectsMinimalRows,
  ProjectsVisualCards,
} from "@/components/portfolio/variants/work";

let registered = false;

/**
 * Idempotently attaches all 29 starter variant components to SECTION_REGISTRY.
 * Safe to invoke from both public renderers and Studio Editor views.
 */
export function ensureStarterVariantsRegistered(): void {
  if (registered) return;
  registered = true;

  // Navigation (3)
  registerVariantComponent("navigation", "top-minimal", NavigationTopMinimal);
  registerVariantComponent("navigation", "top-pill", NavigationTopPill);
  registerVariantComponent("navigation", "floating-dock", NavigationFloatingDock);

  // Header Banner (3)
  registerVariantComponent("header", "fade-banner", HeaderFadeBanner);
  registerVariantComponent("header", "soft-edge", HeaderSoftEdge);
  registerVariantComponent("header", "framed-cover", HeaderFramedCover);

  // Hero (3)
  registerVariantComponent("hero", "inline-avatar", HeroInlineAvatar);
  registerVariantComponent("hero", "profile-header", HeroProfileHeader);
  registerVariantComponent("hero", "editorial-serif", HeroEditorialSerif);

  // About (2)
  registerVariantComponent("about", "prose-story", AboutProseStory);
  registerVariantComponent("about", "facts-grid", AboutFactsGrid);

  // Experience (2)
  registerVariantComponent("experience", "accordion-rows", ExperienceAccordionRows);
  registerVariantComponent("experience", "vertical-timeline", ExperienceVerticalTimeline);

  // Projects (3)
  registerVariantComponent("projects", "visual-cards", ProjectsVisualCards);
  registerVariantComponent("projects", "minimal-rows", ProjectsMinimalRows);
  registerVariantComponent("projects", "featured-stack", ProjectsFeaturedStack);

  // Open Source (2)
  registerVariantComponent("oss", "pr-ledger", OssPrLedger);
  registerVariantComponent("oss", "repo-cards", OssRepoCards);

  // Activity (2)
  registerVariantComponent("activity", "dual-heatmap", ActivityDualHeatmap);
  registerVariantComponent("activity", "compact-stats", ActivityCompactStats);

  // Skills (2)
  registerVariantComponent("skills", "icon-pills", SkillsIconPills);
  registerVariantComponent("skills", "grouped-matrix", SkillsGroupedMatrix);

  // Blogs (2)
  registerVariantComponent("blogs", "article-list", BlogsArticleList);
  registerVariantComponent("blogs", "editorial-cards", BlogsEditorialCards);

  // Achievements (2)
  registerVariantComponent("achievements", "award-cards", AchievementsAwardCards);
  registerVariantComponent("achievements", "compact-honors", AchievementsCompactHonors);

  // Education (2)
  registerVariantComponent("education", "academic-rows", EducationAcademicRows);
  registerVariantComponent("education", "minimal-line", EducationMinimalLine);

  // Contact (2)
  registerVariantComponent("contact", "social-cta", ContactSocialCta);
  registerVariantComponent("contact", "minimal-inline", ContactMinimalInline);

  // Footer (2)
  registerVariantComponent("footer", "minimal-bar", FooterMinimalBar);
  registerVariantComponent("footer", "centered-note", FooterCenteredNote);
}
