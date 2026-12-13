"use client";

import React from "react";
import {
  DEFAULT_SECTION_ORDER,
  VinitSectionId,
  VinitTemplateData,
} from "@/templates/vinit-developer";
import {
  VinitAchievementsSection,
  VinitActivitySection,
  VinitBlogsSection,
  VinitContactSection,
  VinitFooterSection,
  VinitHeroSection,
  VinitNavbarSection,
  VinitProjectsSection,
  VinitTechStackSection,
  getVinitPalette,
} from "./sections";
import type { VinitCanvasEditorBridge } from "./editor-bridge";

export interface TemplateSectionMeta {
  id: VinitSectionId;
  label: string;
  componentName: string;
  tag: string;
  summary: string;
  padding: string;
}

export const VINIT_SECTIONS_META: TemplateSectionMeta[] = [
  {
    id: "navbar",
    label: "Navbar",
    componentName: "Navbar",
    tag: "header",
    summary: "Top anchor links and theme toggle",
    padding: "32px 0 56px",
  },
  {
    id: "about",
    label: "Hero & About",
    componentName: "HeroAbout",
    tag: "section#about",
    summary: "Tilted squircle avatar, headline, rich bio, and social icons",
    padding: "16px 0 16px",
  },
  {
    id: "github",
    label: "Activity",
    componentName: "ActivityHeatmap",
    tag: "section#activity",
    summary: "52-week GitHub & LeetCode contribution heatmap",
    padding: "56px 0 16px",
  },
  {
    id: "projects",
    label: "Projects",
    componentName: "ProjectsGrid",
    tag: "section#projects",
    summary: "2-column desktop / 1-column mobile showcase cards",
    padding: "24px 0 40px",
  },
  {
    id: "blogs",
    label: "Blogs",
    componentName: "BlogsAccordion",
    tag: "section#blogs",
    summary: "Expandable writing list with read time and external links",
    padding: "0 0 40px",
  },
  {
    id: "achievements",
    label: "Achievements",
    componentName: "AchievementsTimeline",
    tag: "section#achievements",
    summary: "Vertical thread timeline for hackathons, awards, or roles",
    padding: "0 0 40px",
  },
  {
    id: "tech-stack",
    label: "Tech Stack",
    componentName: "TechStackPills",
    tag: "section#tech-stack",
    summary: "Compact bordered tech pills",
    padding: "0 0 40px",
  },
  {
    id: "contact",
    label: "Contact",
    componentName: "ContactPanel",
    tag: "section#contact",
    summary: "Quick icon actions paired with direct message box",
    padding: "16px 0 24px",
  },
  {
    id: "footer",
    label: "Footer",
    componentName: "Footer",
    tag: "footer",
    summary: "Socials, location clock, visitor counter, and back-to-top",
    padding: "16px 0 56px",
  },
];

interface VinitTemplateProps {
  data: VinitTemplateData;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
  onChangeData?: (updater: (prev: VinitTemplateData) => VinitTemplateData) => void;
  onToggleMode?: () => void;
  renderAboutBio?: (
    bioHtml: string,
    style: React.CSSProperties
  ) => React.ReactNode;
  wrapSection?: (
    meta: TemplateSectionMeta,
    node: React.ReactNode
  ) => React.ReactNode;
}

export function VinitDeveloperTemplate({
  data,
  editable = false,
  editorBridge,
  onChangeData,
  onToggleMode,
  renderAboutBio,
  wrapSection,
}: VinitTemplateProps) {
  const palette = getVinitPalette(data.mode);
  const sectionOrder =
    data.sectionOrder && data.sectionOrder.length > 0
      ? data.sectionOrder
      : DEFAULT_SECTION_ORDER;
  const hiddenSet = new Set(data.hiddenSections ?? []);

  const renderSectionNode = (id: VinitSectionId): React.ReactNode => {
    switch (id) {
      case "navbar":
        return (
          <VinitNavbarSection
            navLinks={data.navLinks}
            palette={palette}
            editable={editable}
            editorBridge={editorBridge}
            onChangeNavLinks={(navLinks) =>
              onChangeData?.((prev) => ({ ...prev, navLinks }))
            }
            onToggleMode={onToggleMode}
          />
        );
      case "about":
        return (
          <VinitHeroSection
            hero={data.hero}
            palette={palette}
            editable={editable}
            editorBridge={editorBridge}
            onChangeHero={(patch) =>
              onChangeData?.((prev) => ({
                ...prev,
                hero: { ...prev.hero, ...patch },
              }))
            }
            renderBio={renderAboutBio}
          />
        );
      case "github":
        return (
          <VinitActivitySection
            activity={data.activity}
            palette={palette}
            editable={editable}
            editorBridge={editorBridge}
          />
        );
      case "projects":
        return (
          <VinitProjectsSection
            projects={data.projects}
            palette={palette}
            editable={editable}
            editorBridge={editorBridge}
            onChangeProjects={(projects) =>
              onChangeData?.((prev) => ({ ...prev, projects }))
            }
          />
        );
      case "blogs":
        return (
          <VinitBlogsSection
            blogs={data.blogs}
            palette={palette}
            editable={editable}
            editorBridge={editorBridge}
            onChangeBlogs={(blogs) =>
              onChangeData?.((prev) => ({ ...prev, blogs }))
            }
          />
        );
      case "achievements":
        return (
          <VinitAchievementsSection
            achievements={data.achievements}
            palette={palette}
            editable={editable}
            editorBridge={editorBridge}
            onChangeAchievements={(achievements) =>
              onChangeData?.((prev) => ({ ...prev, achievements }))
            }
          />
        );
      case "tech-stack":
        return (
          <VinitTechStackSection
            techStack={data.techStack}
            palette={palette}
            editable={editable}
            onChangeTechStack={(techStack) =>
              onChangeData?.((prev) => ({ ...prev, techStack }))
            }
          />
        );
      case "contact":
        return (
          <VinitContactSection
            contact={data.contact}
            palette={palette}
            editable={editable}
            editorBridge={editorBridge}
          />
        );
      case "footer":
        return (
          <VinitFooterSection
            footer={data.footer}
            palette={palette}
            editable={editable}
            editorBridge={editorBridge}
            onChangeFooter={(patch) =>
              onChangeData?.((prev) => ({
                ...prev,
                footer: { ...prev.footer, ...patch },
              }))
            }
          />
        );
    }
  };

  return (
    <div
      style={{
        colorScheme: data.mode,
        backgroundColor: palette.bg,
        color: palette.ink,
      }}
      className="@container min-h-full w-full overflow-x-hidden font-sans antialiased transition-colors duration-200"
    >
      <div className="mx-auto w-full max-w-[720px] px-6 @[640px]:px-8">
        {sectionOrder.map((id) => {
          if (hiddenSet.has(id)) return null;
          const meta = VINIT_SECTIONS_META.find((m) => m.id === id);
          if (!meta) return null;
          const node = renderSectionNode(id);
          return wrapSection ? (
            wrapSection(meta, node)
          ) : (
            <div key={meta.id} data-section-id={meta.id}>
              {node}
            </div>
          );
        })}
      </div>
    </div>
  );
}
