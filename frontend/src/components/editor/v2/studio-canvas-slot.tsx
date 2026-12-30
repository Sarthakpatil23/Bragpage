"use client";

import React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  GripVertical,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type { PaletteDragData } from "@/components/editor/v2/studio-left-panel";
import { SECTION_REGISTRY } from "@/components/portfolio/registry";
import {
  isEmptySlot,
  type PortfolioSection,
  type SectionType,
} from "@/types/portfolio";

/**
 * Serene dotted structural silhouettes per section type — directly matching
 * the empty-template sketch: zero instructional paragraphs, zero inline buttons.
 */
function EmptySlotDottedSilhouette({ type }: { type: SectionType }) {
  const dotted =
    "border-[1.5px] border-dotted border-[var(--bp-border-strong)]";

  switch (type) {
    case "header":
      return (
        <div
          aria-hidden="true"
          className={`h-32 w-full rounded-2xl ${dotted}`}
        />
      );

    case "hero":
      return (
        <div aria-hidden="true" className="space-y-4 py-1">
          <div className={`h-12 w-12 rounded-full ${dotted}`} />
          <div className={`h-11 w-full max-w-[440px] rounded-xl ${dotted}`} />
          <div className={`h-16 w-full max-w-[520px] rounded-xl ${dotted}`} />
        </div>
      );

    case "activity":
      return (
        <div
          aria-hidden="true"
          className={`h-28 w-full rounded-xl ${dotted}`}
        />
      );

    case "projects":
      return (
        <div
          aria-hidden="true"
          className="grid grid-cols-1 gap-3.5 @[480px]:grid-cols-2"
        >
          <div className={`h-36 rounded-xl ${dotted}`} />
          <div className={`h-36 rounded-xl ${dotted}`} />
        </div>
      );

    case "skills":
      return (
        <div aria-hidden="true" className="flex flex-wrap gap-2.5 py-1">
          {[88, 72, 96, 80, 68].map((w, i) => (
            <div
              key={i}
              className={`h-9 rounded-lg ${dotted}`}
              style={{ width: `${w}px` }}
            />
          ))}
        </div>
      );

    case "contact":
      return (
        <div aria-hidden="true" className="space-y-3 py-1">
          <div className={`h-12 w-full max-w-[380px] rounded-xl ${dotted}`} />
          <div className="flex gap-2.5">
            <div className={`h-9 w-28 rounded-lg ${dotted}`} />
            <div className={`h-9 w-24 rounded-lg ${dotted}`} />
          </div>
        </div>
      );

    case "footer":
      return (
        <div
          aria-hidden="true"
          className={`h-10 w-full rounded-lg ${dotted}`}
        />
      );

    case "experience":
    case "oss":
    case "blogs":
    case "achievements":
    case "education":
    case "about":
    default:
      return (
        <div aria-hidden="true" className="space-y-3 py-1">
          <div className={`h-12 w-full rounded-xl ${dotted}`} />
          <div className={`h-12 w-full rounded-xl ${dotted}`} />
        </div>
      );
  }
}

export interface EmptySlotDropZoneProps {
  section: PortfolioSection;
  isSelected: boolean;
  activePaletteDrag: PaletteDragData | null;
  isOver: boolean;
  onSelect: () => void;
}

export function EmptySlotDropZone({
  section,
  isSelected,
  activePaletteDrag,
  isOver,
  onSelect,
}: EmptySlotDropZoneProps) {
  const def = SECTION_REGISTRY[section.type];

  const isMatchingDrag =
    activePaletteDrag !== null &&
    activePaletteDrag.sectionType === section.type;
  const isOtherDrag =
    activePaletteDrag !== null &&
    activePaletteDrag.sectionType !== section.type;

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`relative rounded-2xl border-[1.5px] border-dotted px-5 py-5 transition-[border-color,background-color,opacity] duration-150 ${
        isMatchingDrag && isOver
          ? "border-[var(--bp-ink-heading)] bg-[var(--bp-surface)]/70"
          : isMatchingDrag
            ? "border-[var(--bp-ink-secondary)] bg-[var(--bp-surface)]/40"
            : isSelected
              ? "border-[var(--bp-ink-secondary)]/80 bg-[var(--bp-surface)]/25"
              : "border-[var(--bp-border-strong)]/80 bg-transparent hover:border-[var(--bp-ink-muted)]"
      } ${isOtherDrag ? "opacity-50" : ""}`}
    >
      {/* Quiet Corner Label — Zero Instructional Paragraphs or Button Spam */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span
          className={`font-mono text-[10.5px] uppercase tracking-[0.06em] transition-colors ${
            isSelected || isMatchingDrag
              ? "font-semibold text-[var(--bp-ink-heading)]"
              : "font-medium text-[var(--bp-ink-muted)]"
          }`}
        >
          {def.shortLabel}
        </span>

        {isMatchingDrag && (
          <span className="rounded-md bg-[var(--bp-ink-heading)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--bp-bg-outer)]">
            {isOver ? `Drop ${activePaletteDrag.label}` : "Drop here"}
          </span>
        )}
      </div>

      <EmptySlotDottedSilhouette type={section.type} />
    </div>
  );
}

export interface SortableCanvasSectionProps {
  section: PortfolioSection;
  index: number;
  totalCount: number;
  isSelected: boolean;
  isHovered: boolean;
  activePaletteDrag: PaletteDragData | null;
  onSelect: () => void;
  onHover: (hovered: boolean) => void;
  onMove: (delta: -1 | 1) => void;
  onToggleVisible: () => void;
  onClearSlot: () => void;
  onRemove: () => void;
  children: React.ReactNode;
}

export function SortableCanvasSection({
  section,
  index,
  totalCount,
  isSelected,
  isHovered,
  activePaletteDrag,
  onSelect,
  onHover,
  onMove,
  onToggleVisible,
  onClearSlot,
  onRemove,
  children,
}: SortableCanvasSectionProps) {
  const empty = isEmptySlot(section);
  const def = SECTION_REGISTRY[section.type];

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
    isOver,
  } = useSortable({
    id: section.id,
    data: {
      source: empty ? "canvas-slot" : "canvas-section",
      sectionId: section.id,
      sectionType: section.type,
      isEmpty: empty,
      index,
    },
  });

  const showInsertBar =
    isOver &&
    activePaletteDrag !== null &&
    !(empty && activePaletteDrag.sectionType === section.type);

  const canMoveUp = index > 0;
  const canMoveDown = index < totalCount - 1;

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={`relative rounded-2xl transition-[box-shadow,opacity] duration-150 ${
        isDragging ? "z-30 opacity-50" : ""
      } ${
        !empty
          ? `-mx-2 px-2 py-1 ${
              isSelected
                ? "ring-1 ring-[var(--bp-ink-heading)]/55"
                : isHovered
                  ? "cursor-pointer ring-1 ring-[var(--bp-border-strong)]"
                  : "cursor-pointer"
            }`
          : "cursor-pointer"
      }`}
    >
      {/* Top Insertion Line when dragging a component between sections */}
      {showInsertBar && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 inset-x-0 z-30 flex items-center gap-1.5"
        >
          <span className="h-2 w-2 rounded-full bg-[var(--bp-ink-heading)]" />
          <span className="h-0.5 flex-1 rounded-full bg-[var(--bp-ink-heading)]" />
          <span className="rounded bg-[var(--bp-ink-heading)] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[var(--bp-bg-outer)]">
            Insert {activePaletteDrag.label}
          </span>
        </div>
      )}

      {/* Quiet Label on Filled Section Hover/Select Only (No Double Border on Empty Slots) */}
      {!empty && (isSelected || isHovered) && (
        <div className="pointer-events-none absolute -top-2.5 left-2.5 z-20 inline-flex items-center gap-1 rounded bg-[var(--ed-bubble-bg)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-neutral-200 shadow-xs">
          <span>{def.shortLabel}</span>
        </div>
      )}

      {/* Subtle Monochrome Action Toolbar ONLY when Selected */}
      {isSelected && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute -top-3 right-2.5 z-20 flex items-center gap-0.5 rounded-[7px] border border-[var(--ed-bubble-border)] bg-[var(--ed-bubble-bg)] p-0.5 text-neutral-300 shadow-md"
        >
          <button
            type="button"
            {...attributes}
            {...listeners}
            title="Drag section to reorder"
            aria-label={`Drag ${def.label} to reorder`}
            className="inline-flex h-5.5 w-5.5 cursor-grab items-center justify-center rounded hover:bg-white/10 hover:text-white active:cursor-grabbing"
          >
            <GripVertical className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!canMoveUp}
            onClick={() => onMove(-1)}
            title="Move up"
            aria-label={`Move ${def.label} up`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!canMoveDown}
            onClick={() => onMove(1)}
            title="Move down"
            aria-label={`Move ${def.label} down`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowDown className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleVisible}
            title={section.visible ? "Hide section" : "Show section"}
            aria-label={section.visible ? `Hide ${def.label}` : `Show ${def.label}`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded hover:bg-white/10 hover:text-white"
          >
            {section.visible ? (
              <EyeOff className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Eye className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
          {!empty && (
            <button
              type="button"
              onClick={onClearSlot}
              title="Reset to empty slot"
              aria-label={`Reset ${def.label} to empty slot`}
              className="inline-flex h-5.5 w-5.5 items-center justify-center rounded hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onRemove}
            title="Remove section"
            aria-label={`Remove ${def.label}`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded hover:bg-red-500/20 hover:text-red-200"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      )}

      {children}
    </div>
  );
}
