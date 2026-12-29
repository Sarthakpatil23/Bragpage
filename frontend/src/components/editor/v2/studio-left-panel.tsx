"use client";

import React, { useMemo, useRef, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Activity,
  Award,
  BookOpen,
  Briefcase,
  Cpu,
  Eye,
  EyeOff,
  FolderGit2,
  GitPullRequest,
  GraduationCap,
  GripVertical,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Mail,
  PanelBottom,
  PanelTop,
  Plus,
  Sparkles,
  Trash2,
  User,
  UserCircle2,
  Wand2,
  X,
} from "lucide-react";
import {
  SECTION_REGISTRY,
  listSectionDefinitions,
  type VariantDensity,
} from "@/components/portfolio/registry";
import {
  isEmptySlot,
  type PortfolioSection,
  type SectionType,
} from "@/types/portfolio";

export const V2_SECTION_ICONS: Record<
  SectionType,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  navigation: PanelTop,
  header: ImageIcon,
  hero: User,
  about: UserCircle2,
  experience: Briefcase,
  projects: FolderGit2,
  oss: GitPullRequest,
  activity: Activity,
  skills: Cpu,
  blogs: BookOpen,
  achievements: Award,
  education: GraduationCap,
  contact: Mail,
  footer: PanelBottom,
};

export interface PaletteDragData {
  source: "palette";
  sectionType: SectionType;
  variantId: string;
  label: string;
}

function SortableV2LayerRow({
  section,
  isSelected,
  onSelect,
  onToggleVisible,
  onRemove,
}: {
  section: PortfolioSection;
  isSelected: boolean;
  onSelect: () => void;
  onToggleVisible: () => void;
  onRemove: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: `layer::${section.id}`,
    data: {
      source: "layer",
      sectionId: section.id,
      sectionType: section.type,
    },
  });

  const def = SECTION_REGISTRY[section.type];
  const Icon = V2_SECTION_ICONS[section.type] ?? Layers;
  const empty = isEmptySlot(section);
  const variantLabel = section.variant
    ? def.variants.find((v) => v.id === section.variant)?.label ?? section.variant
    : "Empty slot";

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`group flex items-center gap-1 rounded-lg px-1.5 py-1.5 text-[12.5px] transition-colors ${
        isDragging ? "z-30 opacity-60 shadow-md" : ""
      } ${
        isSelected
          ? "bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
          : "text-[var(--color-text-secondary)] hover:bg-[var(--ed-surface-hover)] hover:text-[var(--color-text-heading)]"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Drag to reorder ${def.label}`}
        className="inline-flex h-6 w-5 shrink-0 cursor-grab items-center justify-center rounded text-[var(--color-text-muted)] opacity-60 hover:opacity-100 active:cursor-grabbing"
      >
        <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 items-center gap-2 text-start focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ed-selection)]"
      >
        <Icon
          className={`h-3.5 w-3.5 shrink-0 ${
            isSelected
              ? "text-[var(--ed-selection)]"
              : "text-[var(--color-text-muted)]"
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">
          <span
            className={`block truncate font-medium leading-[1.25] ${
              !section.visible ? "line-through opacity-55" : ""
            }`}
          >
            {def.label}
          </span>
          <span className="block truncate text-[10.5px] text-[var(--color-text-muted)]">
            {variantLabel}
          </span>
        </span>
      </button>

      {empty && (
        <span className="shrink-0 rounded border border-dashed border-[var(--ed-border-strong)] px-1.5 py-0.5 font-mono text-[9.5px] text-[var(--color-text-muted)]">
          Empty
        </span>
      )}

      <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
        <button
          type="button"
          onClick={onToggleVisible}
          aria-label={section.visible ? `Hide ${def.label}` : `Show ${def.label}`}
          title={section.visible ? "Hide section" : "Show section"}
          className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
        >
          {section.visible ? (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${def.label}`}
          title="Remove section"
          className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function DraggablePaletteVariantCard({
  variant,
  isSuggested,
  onClickApply,
}: {
  variant: {
    id: string;
    sectionType: SectionType;
    label: string;
    description: string;
    density: VariantDensity;
  };
  isSuggested: boolean;
  onClickApply: () => void;
}) {
  const dragData: PaletteDragData = {
    source: "palette",
    sectionType: variant.sectionType,
    variantId: variant.id,
    label: `${SECTION_REGISTRY[variant.sectionType].shortLabel} · ${variant.label}`,
  };

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette::${variant.sectionType}::${variant.id}`,
    data: dragData,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`group flex cursor-grab items-start justify-between gap-2 rounded-[10px] border bg-[var(--ed-surface)] p-2.5 transition-[border-color,opacity,background-color] active:cursor-grabbing ${
        isDragging
          ? "border-[var(--ed-selection)] opacity-45"
          : isSuggested
            ? "border-[var(--ed-selection)]/45 hover:border-[var(--ed-selection)]"
            : "border-[var(--ed-border)] hover:border-[var(--ed-border-strong)]"
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[12px] font-semibold text-[var(--color-text-heading)]">
            {variant.label}
          </span>
          <span className="shrink-0 rounded bg-[var(--ed-panel-bg)] px-1 py-0.5 font-mono text-[9.5px] uppercase text-[var(--color-text-muted)]">
            {variant.density}
          </span>
        </div>
        <p className="mt-0.5 text-[11px] leading-[1.4] text-[var(--color-text-muted)]">
          {variant.description}
        </p>
      </div>

      {/* Single-pointer click alternative for WCAG 2.5.7 + speed */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onClickApply();
        }}
        aria-label={`Add ${variant.label} to canvas`}
        title="Click to apply or insert"
        className="mt-0.5 inline-flex h-6 shrink-0 items-center gap-0.5 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-panel-bg)] px-1.5 text-[10.5px] font-semibold text-[var(--color-text-heading)] transition-colors hover:border-[var(--ed-selection)] hover:bg-[var(--ed-selection)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ed-selection)]"
      >
        <Plus className="h-3 w-3" aria-hidden="true" />
        <span>Use</span>
      </button>
    </div>
  );
}

export interface StudioLeftPanelProps {
  sections: PortfolioSection[];
  selectedSectionId: string | null;
  activeTab: "layers" | "components";
  onChangeTab: (tab: "layers" | "components") => void;
  onSelectSection: (sectionId: string | null) => void;
  onToggleVisible: (sectionId: string) => void;
  onRemoveSection: (sectionId: string) => void;
  onAddEmptySection: (type: SectionType) => void;
  onApplyVariantClick: (type: SectionType, variantId: string) => void;
  onAutoFillEmptySlots: () => void;
  onCloseMobile?: () => void;
}

export function StudioLeftPanel({
  sections,
  selectedSectionId,
  activeTab,
  onChangeTab,
  onSelectSection,
  onToggleVisible,
  onRemoveSection,
  onAddEmptySection,
  onApplyVariantClick,
  onAutoFillEmptySlots,
  onCloseMobile,
}: StudioLeftPanelProps) {
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [filterToSelected, setFilterToSelected] = useState(true);
  const layersTabRef = useRef<HTMLButtonElement>(null);
  const componentsTabRef = useRef<HTMLButtonElement>(null);

  const selectedSection = useMemo(
    () => sections.find((s) => s.id === selectedSectionId) ?? null,
    [sections, selectedSectionId]
  );

  const emptySlotCount = useMemo(
    () => sections.filter(isEmptySlot).length,
    [sections]
  );

  const existingTypes = useMemo(
    () => new Set(sections.map((s) => s.type)),
    [sections]
  );

  const allSectionDefs = useMemo(() => listSectionDefinitions(), []);

  const visibleComponentDefs = useMemo(() => {
    if (filterToSelected && selectedSection) {
      return [SECTION_REGISTRY[selectedSection.type]];
    }
    return allSectionDefs;
  }, [filterToSelected, selectedSection, allSectionDefs]);

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = activeTab === "layers" ? "components" : "layers";
      onChangeTab(next);
      (next === "layers" ? layersTabRef : componentsTabRef).current?.focus();
    }
  };

  return (
    <aside
      aria-label="Layers and Components"
      className="flex h-full w-full flex-col border-e border-[var(--ed-border)] bg-[var(--ed-panel-bg)] text-[var(--color-text-primary)]"
    >
      {/* Accessible Tablist Header */}
      <div className="flex items-center justify-between border-b border-[var(--ed-border)] px-2.5 pt-2">
        <div
          role="tablist"
          aria-label="Sidebar panels"
          onKeyDown={handleTabKeyDown}
          className="flex items-center gap-1"
        >
          <button
            ref={layersTabRef}
            id="studio-tab-layers"
            type="button"
            role="tab"
            aria-selected={activeTab === "layers"}
            tabIndex={activeTab === "layers" ? 0 : -1}
            onClick={() => onChangeTab("layers")}
            className={`relative inline-flex items-center gap-1.5 px-2.5 pb-2.5 pt-1 text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ed-selection)] ${
              activeTab === "layers"
                ? "text-[var(--color-text-heading)] after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-[var(--ed-selection)] after:content-['']"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-heading)]"
            }`}
          >
            <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Layers</span>
            <span className="font-mono text-[10.5px] tabular-nums opacity-70">
              {sections.length}
            </span>
          </button>

          <button
            ref={componentsTabRef}
            id="studio-tab-components"
            type="button"
            role="tab"
            aria-selected={activeTab === "components"}
            tabIndex={activeTab === "components" ? 0 : -1}
            onClick={() => onChangeTab("components")}
            className={`relative inline-flex items-center gap-1.5 px-2.5 pb-2.5 pt-1 text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ed-selection)] ${
              activeTab === "components"
                ? "text-[var(--color-text-heading)] after:absolute after:inset-x-0 after:bottom-0 after:border-b-2 after:border-[var(--ed-selection)] after:content-['']"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-heading)]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Components</span>
          </button>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="mb-1.5 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* LAYERS TABPANEL */}
      <div
        role="tabpanel"
        aria-labelledby="studio-tab-layers"
        hidden={activeTab !== "layers"}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="bp-scroll flex-1 space-y-1 overflow-y-auto overscroll-contain p-2">
          {/* Page Shell / Canvas root selector */}
          <button
            type="button"
            onClick={() => onSelectSection(null)}
            className={`mb-1.5 flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold transition-colors ${
              selectedSectionId === null
                ? "border-[var(--ed-selection)]/40 bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                : "border-[var(--ed-border)] bg-[var(--ed-surface)]/70 text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
            }`}
          >
            <span className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--ed-selection)]" aria-hidden="true" />
              <span>Page shell & theme</span>
            </span>
          </button>

          <SortableContext
            items={sections.map((s) => `layer::${s.id}`)}
            strategy={verticalListSortingStrategy}
          >
            {sections.map((section) => (
              <SortableV2LayerRow
                key={section.id}
                section={section}
                isSelected={section.id === selectedSectionId}
                onSelect={() => onSelectSection(section.id)}
                onToggleVisible={() => onToggleVisible(section.id)}
                onRemove={() => onRemoveSection(section.id)}
              />
            ))}
          </SortableContext>

          {sections.length === 0 && (
            <p className="px-2 py-6 text-center text-[12px] text-[var(--color-text-muted)]">
              No sections yet. Add a slot below or drag a component onto the
              canvas.
            </p>
          )}
        </div>

        {/* Bottom Layer Actions: Auto-fill empty slots + Add Section */}
        <div className="space-y-2 border-t border-[var(--ed-border)] p-2.5">
          {emptySlotCount > 0 && (
            <button
              type="button"
              onClick={onAutoFillEmptySlots}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--ed-selection)]/35 bg-[var(--ed-selection-tint)] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--color-cta-tint-text)] transition-colors hover:bg-[var(--ed-selection)] hover:text-white"
            >
              <Wand2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Auto-fill {emptySlotCount}{" "}
                {emptySlotCount === 1 ? "empty slot" : "empty slots"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowAddPicker((prev) => !prev)}
            aria-expanded={showAddPicker}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2.5 py-1.5 text-[12px] font-semibold text-[var(--color-text-heading)] transition-colors hover:bg-[var(--ed-surface-hover)]"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Add empty section</span>
          </button>

          {showAddPicker && (
            <div className="bp-scroll max-h-48 space-y-0.5 overflow-y-auto overscroll-contain rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)] p-1.5 shadow-sm">
              {allSectionDefs.map((def) => {
                const Icon = V2_SECTION_ICONS[def.type];
                const disabled = !def.allowMultiple && existingTypes.has(def.type);
                return (
                  <button
                    key={def.type}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      onAddEmptySection(def.type);
                      setShowAddPicker(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-start text-[12px] text-[var(--color-text-heading)] hover:bg-[var(--ed-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]" aria-hidden="true" />
                      <span className="truncate font-medium">{def.label}</span>
                    </span>
                    {disabled && (
                      <span className="shrink-0 font-mono text-[9.5px] text-[var(--color-text-muted)]">
                        Added
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* COMPONENTS PALETTE TABPANEL */}
      <div
        role="tabpanel"
        aria-labelledby="studio-tab-components"
        hidden={activeTab !== "components"}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="border-b border-[var(--ed-border)] px-2.5 py-2">
          <p className="text-[11px] leading-[1.4] text-[var(--color-text-muted)]">
            Drag onto a matching slot or between sections, or select{" "}
            <strong className="font-semibold text-[var(--color-text-heading)]">
              Use
            </strong>
            .
          </p>

          {selectedSection && (
            <div className="mt-2 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setFilterToSelected(true)}
                aria-pressed={filterToSelected}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  filterToSelected
                    ? "bg-[var(--ed-selection)] text-white"
                    : "bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
                }`}
              >
                {SECTION_REGISTRY[selectedSection.type].shortLabel}
              </button>
              <button
                type="button"
                onClick={() => setFilterToSelected(false)}
                aria-pressed={!filterToSelected}
                className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${
                  !filterToSelected
                    ? "bg-[var(--ed-selection)] text-white"
                    : "bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
                }`}
              >
                All sections
              </button>
            </div>
          )}
        </div>

        <div className="bp-scroll flex-1 space-y-4 overflow-y-auto overscroll-contain p-2.5">
          {visibleComponentDefs.map((def) => {
            const Icon = V2_SECTION_ICONS[def.type];
            const matchesSelected = selectedSection?.type === def.type;
            return (
              <div key={def.type} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--color-text-muted)]">
                    <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{def.label}</span>
                  </span>
                  <span className="font-mono text-[10px] tabular-nums text-[var(--color-text-muted)]">
                    {def.variants.length}
                  </span>
                </div>

                <div className="space-y-1.5">
                  {def.variants.map((variant) => (
                    <DraggablePaletteVariantCard
                      key={`${def.type}-${variant.id}`}
                      variant={variant}
                      isSuggested={matchesSelected}
                      onClickApply={() =>
                        onApplyVariantClick(def.type, variant.id)
                      }
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
