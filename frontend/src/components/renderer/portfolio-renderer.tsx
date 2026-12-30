import React from "react";
import { PageShell, SectionDivider } from "@/components/portfolio/page-shell";
import {
  getSectionDefinition,
  getVariantDefinition,
  type SectionComponentProps,
  type SectionRenderMode,
} from "@/components/portfolio/registry";
import { ensureStarterVariantsRegistered } from "@/components/portfolio/variants";
import {
  isEmptySlot,
  normalizePortfolioLayout,
  type PortfolioDocument,
  type PortfolioSection,
  type SectionPropsMap,
  type SectionType,
} from "@/types/portfolio";

export interface PortfolioRendererProps {
  document: PortfolioDocument;
  mode?: SectionRenderMode;
  className?: string;
  columnClassName?: string;
  onToggleThemeMode?: () => void;
  /** Editor hook: render interactive drop-zone UI for an unfilled empty slot */
  renderEmptySlot?: (
    section: PortfolioSection,
    index: number
  ) => React.ReactNode;
  /** Editor hook: wrap any rendered section with selection/sortable chrome */
  renderSectionWrapper?: (
    section: PortfolioSection,
    content: React.ReactNode,
    index: number
  ) => React.ReactNode;
  /** Optional custom fallback when a variant's UI component is not registered yet */
  renderPendingVariant?: (section: PortfolioSection) => React.ReactNode;
}

function DefaultEmptySlotPlaceholder({ section }: { section: PortfolioSection }) {
  const def = getSectionDefinition(section.type);
  return (
    <div
      data-empty-slot={section.type}
      className="rounded-2xl border-[1.5px] border-dotted border-[var(--bp-border-strong)] px-5 py-5"
    >
      <span className="mb-3 block font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] text-[var(--bp-ink-muted)]">
        {def.shortLabel}
      </span>
      <div aria-hidden="true" className="space-y-2.5">
        <div className="h-9 w-2/3 rounded-lg border-[1.5px] border-dotted border-[var(--bp-border-strong)]" />
        <div className="h-12 w-full rounded-lg border-[1.5px] border-dotted border-[var(--bp-border-strong)]" />
      </div>
    </div>
  );
}

function DefaultPendingVariantPlaceholder({
  section,
}: {
  section: PortfolioSection;
}) {
  const def = getSectionDefinition(section.type);
  const variantDef = getVariantDefinition(section.type, section.variant);
  return (
    <div
      data-pending-variant={`${section.type}/${section.variant ?? "none"}`}
      className="flex items-center justify-between gap-3 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)] px-4 py-3.5"
    >
      <div className="min-w-0">
        <p className="truncate text-[13px] font-semibold text-[var(--bp-ink-heading)]">
          {def.label} · {variantDef?.label ?? section.variant}
        </p>
        <p className="truncate text-[12px] text-[var(--bp-ink-muted)]">
          {variantDef?.description ?? "Registered section variant"}
        </p>
      </div>
      <span className="shrink-0 rounded-md border border-[var(--bp-border)] px-2 py-0.5 font-mono text-[11px] text-[var(--bp-ink-secondary)]">
        {section.variant}
      </span>
    </div>
  );
}

function isFloatingDockSection(section: PortfolioSection): boolean {
  return section.type === "navigation" && section.variant === "floating-dock";
}

function shouldInsertDividerBetween(
  prev: PortfolioSection,
  next: PortfolioSection
): boolean {
  if (prev.type === "navigation" || next.type === "navigation") {
    return false;
  }
  if (prev.type === "header" && next.type === "hero") {
    return false;
  }
  return true;
}

/**
 * Pure, export-ready JSON-to-UI renderer for Bragpage v2 PortfolioDocuments.
 * - In "public" mode: empty slots (variant === null) and hidden sections
 *   collapse automatically so published portfolios never look broken.
 * - In "editor" mode: empty slots render via `renderEmptySlot` (or a clean
 *   default frame) and sections can be wrapped with sortable/selection chrome.
 */
export function PortfolioRenderer({
  document,
  mode = "public",
  className,
  columnClassName,
  onToggleThemeMode,
  renderEmptySlot,
  renderSectionWrapper,
  renderPendingVariant,
}: PortfolioRendererProps) {
  ensureStarterVariantsRegistered();

  const layout = normalizePortfolioLayout(document.layout);
  const sortedSections = [...document.sections].sort(
    (a, b) => a.order - b.order
  );

  // Filter sections visible in current render mode
  const renderableSections = sortedSections.filter((section) => {
    if (mode === "public") {
      return section.visible && !isEmptySlot(section);
    }
    return true;
  });

  // Floating bottom dock is rendered as overlay chrome in public mode
  const floatingDockSection =
    mode === "public"
      ? renderableSections.find(isFloatingDockSection) ?? null
      : null;

  const flowSections = floatingDockSection
    ? renderableSections.filter((s) => s.id !== floatingDockSection.id)
    : renderableSections;

  const hasFloatingDock =
    Boolean(floatingDockSection) ||
    renderableSections.some((s) => s.visible && isFloatingDockSection(s));

  const renderSectionContent = (
    section: PortfolioSection,
    index: number
  ): React.ReactNode => {
    if (isEmptySlot(section)) {
      return renderEmptySlot ? (
        renderEmptySlot(section, index)
      ) : (
        <DefaultEmptySlotPlaceholder section={section} />
      );
    }

    const variantDef = getVariantDefinition(section.type, section.variant);
    if (variantDef?.component) {
      const VariantComponent = variantDef.component as React.ComponentType<
        SectionComponentProps<SectionType>
      >;
      const def = getSectionDefinition(section.type);
      const mergedProps = {
        ...(def.defaultEmptyProps() as unknown as Record<string, unknown>),
        ...(section.props ?? {}),
      } as unknown as SectionPropsMap[SectionType];

      return (
        <VariantComponent
          sectionId={section.id}
          props={mergedProps}
          variantOptions={{
            ...(variantDef.defaultVariantOptions ?? {}),
            ...(section.variantOptions ?? {}),
          }}
          theme={document.theme}
          layout={layout}
          mode={mode}
          onToggleThemeMode={onToggleThemeMode}
        />
      );
    }

    return renderPendingVariant ? (
      renderPendingVariant(section)
    ) : (
      <DefaultPendingVariantPlaceholder section={section} />
    );
  };

  const overlayChrome = floatingDockSection
    ? renderSectionContent(floatingDockSection, -1)
    : null;

  const seenAnchorTypes = new Set<SectionType>();

  return (
    <PageShell
      theme={document.theme}
      layout={layout}
      hasFloatingDock={hasFloatingDock}
      className={className}
      columnClassName={columnClassName}
      overlayChrome={overlayChrome}
    >
      {flowSections.map((section, index) => {
        const def = getSectionDefinition(section.type);
        const isFirstOfType = !seenAnchorTypes.has(section.type);
        seenAnchorTypes.add(section.type);
        const content = renderSectionContent(section, index);
        const wrapped = renderSectionWrapper
          ? renderSectionWrapper(section, content, index)
          : content;

        const prev = index > 0 ? flowSections[index - 1] : null;
        const showDivider =
          prev !== null && shouldInsertDividerBetween(prev, section);

        return (
          <React.Fragment key={section.id}>
            {showDivider && <SectionDivider style={layout.dividerStyle} />}
            <section
              id={
                mode === "public"
                  ? isFirstOfType
                    ? def.anchorId
                    : section.id
                  : undefined
              }
              data-section-id={section.id}
              data-section-type={section.type}
              data-section-variant={section.variant ?? "empty"}
              className={
                mode === "editor" && !section.visible ? "opacity-45" : undefined
              }
            >
              {wrapped}
            </section>
          </React.Fragment>
        );
      })}
    </PageShell>
  );
}
