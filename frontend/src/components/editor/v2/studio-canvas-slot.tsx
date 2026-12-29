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
  LayoutGrid,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import {
  V2_SECTION_ICONS,
  type PaletteDragData,
} from "@/components/editor/v2/studio-left-panel";
import { SECTION_REGISTRY } from "@/components/portfolio/registry";
import { isEmptySlot, type PortfolioSection } from "@/types/portfolio";

export interface EmptySlotDropZoneProps {
  section: PortfolioSection;
  isSelected: boolean;
  activePaletteDrag: PaletteDragData | null;
  isOver: boolean;
  onSelect: () => void;
  onQuickFill: (variantId: string) => void;
  onBrowseComponents: () => void;
}

export function EmptySlotDropZone({
  section,
  isSelected,
  activePaletteDrag,
  isOver,
  onSelect,
  onQuickFill,
  onBrowseComponents,
}: EmptySlotDropZoneProps) {
  const def = SECTION_REGISTRY[section.type];
  const Icon = V2_SECTION_ICONS[section.type];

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
      className={`relative rounded-xl border-2 border-dashed px-5 py-6 text-center transition-[border-color,background-color,opacity] duration-150 ${
        isMatchingDrag && isOver
          ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)]"
          : isMatchingDrag
            ? "border-[var(--ed-selection)]/70 bg-[var(--ed-selection-tint)]/50"
            : isSelected
              ? "border-[var(--ed-selection)]/75 bg-[var(--bp-surface)]/75"
              : "border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/45 hover:border-[var(--bp-ink-muted)]"
      } ${isOtherDrag ? "opacity-65" : ""}`}
    >
      {/* Matching drop callout banner */}
      {isMatchingDrag && (
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--ed-selection)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
          <span>
            {isOver
              ? `Release to snap ${activePaletteDrag.label} here`
              : `Drop ${def.shortLabel} component here`}
          </span>
        </p>
      )}

      <div className="mx-auto flex max-w-[440px] flex-col items-center gap-2">
        <span
          aria-hidden="true"
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--bp-border-strong)] bg-[var(--bp-bg-column)] text-[var(--bp-ink-secondary)]"
        >
          <Icon className="h-4 w-4" strokeWidth={1.75} />
        </span>

        <div>
          <p className="text-[14px] font-semibold tracking-[-0.01em] text-[var(--bp-ink-heading)]">
            {def.label} slot
          </p>
          <p className="mt-0.5 text-[12px] leading-[1.45] text-[var(--bp-ink-muted)]">
            Pick a layout below or drag a {def.shortLabel.toLowerCase()}{" "}
            component from the Components panel.
          </p>
        </div>

        {/* Fast One-Click Variant Quick-Picks */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-2 flex flex-wrap items-center justify-center gap-1.5"
        >
          {def.variants.map((variant) => (
            <button
              key={variant.id}
              type="button"
              onClick={() => onQuickFill(variant.id)}
              className="bp-focus-ring inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-bg-column)] px-3 py-1 text-[12px] font-semibold text-[var(--bp-ink-heading)] transition-colors hover:border-[var(--ed-selection)] hover:bg-[var(--ed-selection)] hover:text-white"
            >
              <span>{variant.label}</span>
            </button>
          ))}

          <button
            type="button"
            onClick={onBrowseComponents}
            className="bp-focus-ring inline-flex min-h-8 items-center gap-1 rounded-lg border border-transparent px-2.5 py-1 text-[11.5px] font-medium text-[var(--bp-ink-muted)] transition-colors hover:text-[var(--bp-ink-heading)]"
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Browse</span>
          </button>
        </div>
      </div>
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
  onInspect: () => void;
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
  onInspect,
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
      className={`relative -mx-2 rounded-[12px] px-2 py-1 transition-shadow duration-150 ${
        isDragging ? "z-30 opacity-50" : ""
      } ${
        isSelected
          ? "ring-[1.5px] ring-[var(--ed-selection)]"
          : isHovered
            ? "cursor-pointer ring-1 ring-[var(--ed-selection)]/45"
            : "cursor-pointer"
      }`}
    >
      {/* Top Insertion Line when dragging a component between sections */}
      {showInsertBar && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-2 inset-x-0 z-30 flex items-center gap-1.5"
        >
          <span className="h-2 w-2 rounded-full bg-[var(--ed-selection)]" />
          <span className="h-0.5 flex-1 rounded-full bg-[var(--ed-selection)]" />
          <span className="rounded bg-[var(--ed-selection)] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-white">
            Insert {activePaletteDrag.label}
          </span>
        </div>
      )}

      {/* Hover / Selected Section Tag */}
      {(isSelected || isHovered) && (
        <div className="pointer-events-none absolute -top-2.5 left-2.5 z-20 inline-flex items-center gap-1 rounded-[5px] bg-[var(--ed-selection)] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-tight text-white shadow-xs">
          <span>{def.label}</span>
          {!empty && section.variant && (
            <span className="opacity-75">· {section.variant}</span>
          )}
        </div>
      )}

      {/* Compact Top-Right Action Toolbar on Selection */}
      {isSelected && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="absolute -top-3.5 right-2.5 z-20 flex items-center gap-0.5 rounded-[7px] border border-[var(--ed-bubble-border)] bg-[var(--ed-bubble-bg)] p-0.5 text-neutral-200 shadow-lg"
        >
          <button
            type="button"
            {...attributes}
            {...listeners}
            title="Drag section to reorder"
            aria-label={`Drag ${def.label} to reorder`}
            className="inline-flex h-5.5 w-5.5 cursor-grab items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white active:cursor-grabbing"
          >
            <GripVertical className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!canMoveUp}
            onClick={() => onMove(-1)}
            title="Move section up"
            aria-label={`Move ${def.label} up`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowUp className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={!canMoveDown}
            onClick={() => onMove(1)}
            title="Move section down"
            aria-label={`Move ${def.label} down`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
          >
            <ArrowDown className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleVisible}
            title={section.visible ? "Hide section" : "Show section"}
            aria-label={section.visible ? `Hide ${def.label}` : `Show ${def.label}`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white"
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
              className="inline-flex h-5.5 w-5.5 items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={onRemove}
            title="Remove section"
            aria-label={`Remove ${def.label}`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded text-neutral-300 hover:bg-red-500/25 hover:text-red-200"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onInspect}
            title="Inspect section"
            aria-label={`Inspect ${def.label}`}
            className="inline-flex h-5.5 w-5.5 items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white"
          >
            <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
          </button>
        </div>
      )}

      {children}
    </div>
  );
}
