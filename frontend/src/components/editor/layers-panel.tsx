"use client";

import React, { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Activity,
  Award,
  BookOpen,
  Check,
  Copy,
  Cpu,
  Eye,
  EyeOff,
  FolderGit2,
  GripVertical,
  Layers,
  LayoutTemplate,
  Lock,
  Mail,
  PanelBottom,
  PanelTop,
  SlidersHorizontal,
  User,
  X,
} from "lucide-react";
import { VINIT_SECTIONS_META } from "@/components/portfolio/vinit/vinit-template";
import { VinitSectionId, VinitTemplateData } from "@/templates/vinit-developer";

const SECTION_ICONS: Record<
  VinitSectionId,
  React.ComponentType<{ className?: string; strokeWidth?: number }>
> = {
  navbar: PanelTop,
  about: User,
  github: Activity,
  projects: FolderGit2,
  blogs: BookOpen,
  achievements: Award,
  "tech-stack": Cpu,
  contact: Mail,
  footer: PanelBottom,
};

function getSectionCount(
  id: VinitSectionId,
  data: VinitTemplateData
): number | null {
  switch (id) {
    case "navbar":
      return data.navLinks.length;
    case "projects":
      return data.projects.length;
    case "blogs":
      return data.blogs.length;
    case "achievements":
      return data.achievements.length;
    case "tech-stack":
      return data.techStack.length;
    default:
      return null;
  }
}

interface SortableLayerRowProps {
  id: VinitSectionId;
  label: string;
  count: number | null;
  pinned: boolean;
  isSelected: boolean;
  isHidden: boolean;
  onSelect: () => void;
  onToggleVisible: () => void;
}

function SortableLayerRow({
  id,
  label,
  count,
  pinned,
  isSelected,
  isHidden,
  onSelect,
  onToggleVisible,
}: SortableLayerRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: pinned });

  const Icon = SECTION_ICONS[id] ?? LayoutTemplate;

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative flex items-center gap-1.5 rounded-[10px] px-1.5 py-1.5 text-[12.5px] transition-colors ${
        isDragging
          ? "ed-card z-20 ring-1 ring-[var(--ed-selection)]"
          : isSelected
            ? "ed-card text-[var(--color-text-heading)]"
            : "text-[var(--color-text-secondary)] hover:bg-[var(--ed-surface-hover)] hover:text-[var(--color-text-heading)]"
      } ${isHidden ? "opacity-55" : ""}`}
    >
      {/* Active Left Accent Pill */}
      {isSelected && !isDragging && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-0.5 h-4 w-[2.5px] -translate-y-1/2 rounded-full bg-[var(--ed-selection)]"
        />
      )}

      {/* Drag Handle or Pin Indicator */}
      {pinned ? (
        <span
          title="Pinned section position"
          className="inline-flex h-5 w-4 shrink-0 items-center justify-center text-[var(--color-text-muted)] opacity-40"
        >
          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
        </span>
      ) : (
        <button
          type="button"
          aria-label={`Drag to reorder ${label}`}
          title="Drag to reorder"
          {...attributes}
          {...listeners}
          className="inline-flex h-5 w-4 shrink-0 cursor-grab items-center justify-center rounded text-[var(--color-text-muted)] opacity-45 transition-opacity group-hover:opacity-90 hover:opacity-100 active:cursor-grabbing"
        >
          <GripVertical className="h-3 w-3" aria-hidden="true" />
        </button>
      )}

      {/* Main Click Target with Concentric Icon Tile */}
      <button
        type="button"
        onClick={onSelect}
        className="ed-press flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
      >
        <span
          className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] transition-colors ${
            isSelected
              ? "bg-[var(--ed-selection)] text-white shadow-xs"
              : "border border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-muted)] group-hover:border-[var(--ed-border-strong)] group-hover:text-[var(--color-text-heading)]"
          }`}
        >
          <Icon className="h-3 w-3" strokeWidth={1.9} />
        </span>

        <span
          className={`truncate text-[12.5px] leading-none ${
            isSelected ? "font-semibold" : "font-medium"
          } ${isHidden ? "line-through decoration-current/50" : ""}`}
        >
          {label}
        </span>
      </button>

      {/* Item Count Pill */}
      {count !== null && (
        <span
          className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
            isSelected
              ? "bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]"
              : "bg-[var(--ed-canvas-bg)] text-[var(--color-text-muted)]"
          }`}
        >
          {count}
        </span>
      )}

      {/* Visibility Toggle */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleVisible();
        }}
        aria-label={isHidden ? `Show ${label} section` : `Hide ${label} section`}
        title={isHidden ? "Show section" : "Hide section"}
        className={`ed-press inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md transition-opacity ${
          isHidden
            ? "bg-[var(--color-brand-tint)] text-[var(--color-brand-accent-text)] opacity-100"
            : "text-[var(--color-text-muted)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
        }`}
      >
        {isHidden ? (
          <EyeOff className="h-3 w-3" aria-hidden="true" />
        ) : (
          <Eye className="h-3 w-3" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

interface LayersPanelProps {
  data: VinitTemplateData;
  pageSlug: string;
  selectedSectionId: VinitSectionId | null;
  onSelectSection: (id: VinitSectionId | null) => void;
  onReorderSections: (nextOrder: VinitSectionId[]) => void;
  onToggleSectionVisibility: (id: VinitSectionId) => void;
  onCloseMobile?: () => void;
}

export function LayersPanel({
  data,
  pageSlug,
  selectedSectionId,
  onSelectSection,
  onReorderSections,
  onToggleSectionVisibility,
  onCloseMobile,
}: LayersPanelProps) {
  const [copiedRoute, setCopiedRoute] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const hiddenSet = new Set(data.hiddenSections);
  const visibleCount = data.sectionOrder.length - data.hiddenSections.length;

  const pinnedTop: VinitSectionId[] = data.sectionOrder.filter(
    (id) => id === "navbar"
  );
  const pinnedBottom: VinitSectionId[] = data.sectionOrder.filter(
    (id) => id === "footer"
  );
  const middleOrder: VinitSectionId[] = data.sectionOrder.filter(
    (id) => id !== "navbar" && id !== "footer"
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = middleOrder.indexOf(active.id as VinitSectionId);
    const newIdx = middleOrder.indexOf(over.id as VinitSectionId);
    if (oldIdx === -1 || newIdx === -1) return;
    const nextMiddle = arrayMove(middleOrder, oldIdx, newIdx);
    onReorderSections([...pinnedTop, ...nextMiddle, ...pinnedBottom]);
  };

  const handleCopyRoute = async () => {
    try {
      await navigator.clipboard.writeText(`https://bragpage.dev/${pageSlug}`);
      setCopiedRoute(true);
      setTimeout(() => setCopiedRoute(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const renderRow = (id: VinitSectionId, pinned: boolean) => {
    const meta = VINIT_SECTIONS_META.find((m) => m.id === id);
    if (!meta) return null;
    return (
      <SortableLayerRow
        key={id}
        id={id}
        label={meta.label}
        count={getSectionCount(id, data)}
        pinned={pinned}
        isSelected={selectedSectionId === id}
        isHidden={hiddenSet.has(id)}
        onSelect={() => {
          onSelectSection(id);
          onCloseMobile?.();
        }}
        onToggleVisible={() => onToggleSectionVisibility(id)}
      />
    );
  };

  return (
    <div className="flex h-full flex-col bg-[var(--ed-panel-bg)] text-[var(--color-text-primary)] select-none">
      {/* Modern Panel Header */}
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--ed-border)] px-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-[7px] border border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-heading)] shadow-2xs">
            <Layers className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
          </span>
          <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-[var(--color-text-heading)]">
            Layers
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--color-text-muted)] tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-success-text)]" />
            <span>
              {visibleCount}/{data.sectionOrder.length}
            </span>
          </span>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close layers panel"
              className="ed-press inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] lg:hidden"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Grouped & Sortable Layers List */}
      <div className="bp-scroll flex-1 space-y-3.5 overflow-y-auto px-2.5 py-3">
        {/* Header Group */}
        <div className="space-y-1">
          <p className="px-1.5 text-[10px] font-semibold tracking-[0.07em] uppercase text-[var(--color-text-muted)] opacity-80">
            Header
          </p>
          {pinnedTop.map((id) => renderRow(id, true))}
        </div>

        {/* Sortable Body Sections Group */}
        <div className="space-y-1">
          <div className="flex items-center justify-between px-1.5">
            <p className="text-[10px] font-semibold tracking-[0.07em] uppercase text-[var(--color-text-muted)] opacity-80">
              Page Sections
            </p>
            <span className="text-[10px] text-[var(--color-text-muted)] opacity-60">
              Drag to sort
            </span>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={middleOrder}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-1">
                {middleOrder.map((id) => renderRow(id, false))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        {/* Footer Group */}
        <div className="space-y-1">
          <p className="px-1.5 text-[10px] font-semibold tracking-[0.07em] uppercase text-[var(--color-text-muted)] opacity-80">
            Footer
          </p>
          {pinnedBottom.map((id) => renderRow(id, true))}
        </div>

        {data.hiddenSections.length > 0 && (
          <div className="rounded-[10px] border border-dashed border-[var(--ed-border-strong)] bg-[var(--ed-surface)]/50 px-2.5 py-2 text-[11px] leading-snug text-[var(--color-text-muted)]">
            {data.hiddenSections.length}{" "}
            {data.hiddenSections.length === 1 ? "section is" : "sections are"}{" "}
            hidden. Click its eye icon to restore.
          </div>
        )}
      </div>

      {/* Elevated Footer Dock: Page Settings + Live Route */}
      <div className="shrink-0 space-y-2 border-t border-[var(--ed-border)] bg-[var(--ed-bar-bg)]/60 p-2.5">
        <button
          type="button"
          onClick={() => {
            onSelectSection(null);
            onCloseMobile?.();
          }}
          className={`ed-press flex w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2 py-2 text-[12px] font-medium transition-colors ${
            selectedSectionId === null
              ? "ed-card text-[var(--color-text-heading)] ring-1 ring-[var(--ed-selection)]/35"
              : "text-[var(--color-text-secondary)] hover:bg-[var(--ed-surface-hover)] hover:text-[var(--color-text-heading)]"
          }`}
        >
          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] ${
              selectedSectionId === null
                ? "bg-[var(--ed-selection)] text-white"
                : "border border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-muted)]"
            }`}
          >
            <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
          </span>
          <span className={selectedSectionId === null ? "font-semibold" : ""}>
            Page Settings
          </span>
        </button>

        <div className="ed-card flex items-center justify-between gap-2 px-2.5 py-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ed-selection)]" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                Route
              </span>
            </div>
            <p className="mt-0.5 truncate font-mono text-[11px] font-medium text-[var(--color-text-heading)]">
              bragpage.dev/{pageSlug}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyRoute}
            aria-label="Copy portfolio URL"
            title={copiedRoute ? "Copied!" : "Copy portfolio URL"}
            className="ed-press inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border border-[var(--ed-border)] bg-[var(--ed-input-bg)] text-[var(--color-text-muted)] hover:border-[var(--ed-border-strong)] hover:text-[var(--color-text-heading)]"
          >
            {copiedRoute ? (
              <Check className="h-3.5 w-3.5 text-[var(--color-success-text)]" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
