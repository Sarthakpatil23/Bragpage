"use client";

import React from "react";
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
  Cpu,
  Eye,
  EyeOff,
  FolderGit2,
  GripVertical,
  LayoutTemplate,
  Lock,
  Mail,
  PanelBottom,
  PanelTop,
  PencilLine,
  User,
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

function getCountLabel(id: VinitSectionId, data: VinitTemplateData): string | null {
  switch (id) {
    case "navbar":
      return `${data.navLinks.length} links`;
    case "about":
      return `${data.hero.socials.length} socials`;
    case "projects":
      return `${data.projects.length} ${data.projects.length === 1 ? "card" : "cards"}`;
    case "blogs":
      return `${data.blogs.length} ${data.blogs.length === 1 ? "post" : "posts"}`;
    case "achievements":
      return `${data.achievements.length} ${data.achievements.length === 1 ? "item" : "items"}`;
    case "tech-stack":
      return `${data.techStack.length} skills`;
    default:
      return null;
  }
}

function SectionSchematic({
  id,
  data,
}: {
  id: VinitSectionId;
  data: VinitTemplateData;
}) {
  switch (id) {
    case "navbar":
      return (
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2">
            {(data.navLinks.length > 0 ? data.navLinks.slice(0, 5) : [{ label: "Home" }]).map(
              (link, idx) => (
                <span
                  key={idx}
                  className="rounded border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-text-muted)]"
                >
                  {link.label}
                </span>
              )
            )}
          </div>
          <span className="h-5 w-5 rounded-full border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)]" />
        </div>
      );

    case "about":
      return (
        <div className="space-y-2.5 pt-2.5">
          <div className="flex items-center gap-2.5">
            <div className="h-4 w-20 rounded bg-[var(--ed-border-strong)]/60" />
            <div className="flex h-8 w-8 -rotate-6 items-center justify-center rounded-lg border border-[var(--ed-border-strong)] bg-[var(--ed-canvas-bg)] font-mono text-[10px] font-semibold text-[var(--color-text-secondary)]">
              {data.hero.avatarInitials || "BP"}
            </div>
            <div className="h-4 w-24 rounded bg-[var(--ed-border-strong)]/80" />
          </div>
          <div className="space-y-1.5">
            <div className="h-2 w-full max-w-[440px] rounded-full bg-[var(--ed-border)]" />
            <div className="h-2 w-4/5 max-w-[360px] rounded-full bg-[var(--ed-border)]" />
            <div className="h-2 w-3/5 max-w-[260px] rounded-full bg-[var(--ed-border)]" />
          </div>
          <div className="flex items-center gap-2 pt-0.5">
            {Array.from({ length: Math.min(6, Math.max(3, data.hero.socials.length)) }).map(
              (_, i) => (
                <span
                  key={i}
                  className="h-4 w-4 rounded-full border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)]"
                />
              )
            )}
          </div>
        </div>
      );

    case "github":
      return (
        <div className="pt-2.5">
          <div className="grid grid-cols-18 gap-1">
            {Array.from({ length: 54 }).map((_, i) => {
              const level = (i * 7 + 3) % 5;
              const opacity =
                level === 0
                  ? "opacity-25"
                  : level === 1
                    ? "opacity-45"
                    : level === 2
                      ? "opacity-65"
                      : "opacity-90";
              return (
                <span
                  key={i}
                  className={`h-2.5 rounded-[2px] bg-[var(--ed-selection)]/35 ${opacity}`}
                />
              );
            })}
          </div>
        </div>
      );

    case "projects": {
      const count = Math.min(4, Math.max(2, data.projects.length));
      return (
        <div className="grid grid-cols-1 gap-2.5 pt-2.5 sm:grid-cols-2">
          {Array.from({ length: count }).map((_, idx) => {
            const p = data.projects[idx];
            return (
              <div
                key={p?.id ?? idx}
                className="rounded-lg border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)]/60 p-2.5"
              >
                <div className="mb-2 h-11 rounded-md border border-dashed border-[var(--ed-border-strong)] bg-[var(--ed-surface)]/70" />
                <p className="truncate font-mono text-[11px] font-medium text-[var(--color-text-secondary)]">
                  {p?.title ?? `Project ${idx + 1}`}
                </p>
                <div className="mt-1.5 h-1.5 w-4/5 rounded-full bg-[var(--ed-border)]" />
                <div className="mt-2 flex gap-1">
                  <span className="h-3 w-10 rounded bg-[var(--ed-border)]" />
                  <span className="h-3 w-8 rounded bg-[var(--ed-border)]" />
                </div>
              </div>
            );
          })}
        </div>
      );
    }

    case "blogs":
      return (
        <div className="divide-y divide-[var(--ed-border)] pt-2">
          {(data.blogs.length > 0 ? data.blogs.slice(0, 3) : [{ id: "0", title: "Article row" }]).map(
            (b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 py-1.5"
              >
                <span className="truncate font-mono text-[11px] text-[var(--color-text-secondary)]">
                  {b.title}
                </span>
                <span className="h-2 w-10 shrink-0 rounded-full bg-[var(--ed-border)]" />
              </div>
            )
          )}
        </div>
      );

    case "achievements":
      return (
        <div className="ml-2 space-y-2 border-l border-[var(--ed-border-strong)] pt-2 pl-3.5">
          {(data.achievements.length > 0
            ? data.achievements.slice(0, 3)
            : [{ id: "0", award: "Milestone", title: "Timeline item", year: "2026" }]
          ).map((a) => (
            <div key={a.id} className="relative flex items-center justify-between gap-2">
              <span className="absolute -left-[18px] h-2 w-2 rounded-full border border-[var(--ed-border-strong)] bg-[var(--ed-surface)]" />
              <span className="truncate font-mono text-[11px] text-[var(--color-text-secondary)]">
                {a.award} — {a.title}
              </span>
              <span className="shrink-0 font-mono text-[10px] text-[var(--color-text-muted)]">
                {a.year}
              </span>
            </div>
          ))}
        </div>
      );

    case "tech-stack":
      return (
        <div className="flex flex-wrap gap-1.5 pt-2.5">
          {(data.techStack.length > 0 ? data.techStack.slice(0, 10) : ["TypeScript", "React", "Next.js"]).map(
            (skill) => (
              <span
                key={skill}
                className="rounded border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-text-muted)]"
              >
                {skill}
              </span>
            )
          )}
          {data.techStack.length > 10 && (
            <span className="px-1 font-mono text-[10px] text-[var(--color-text-muted)]">
              +{data.techStack.length - 10}
            </span>
          )}
        </div>
      );

    case "contact":
      return (
        <div className="flex items-stretch gap-2.5 pt-2.5">
          <div className="flex flex-col gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-5 w-5 rounded border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)]"
              />
            ))}
          </div>
          <div className="flex-1 space-y-1.5 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)]/60 p-2">
            <div className="h-4 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-surface)]" />
            <div className="h-8 w-full rounded border border-[var(--ed-border)] bg-[var(--ed-surface)]" />
          </div>
        </div>
      );

    case "footer":
      return (
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-1.5">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className="h-3.5 w-3.5 rounded-full border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)]"
              />
            ))}
          </div>
          <span className="font-mono text-[10px] text-[var(--color-text-muted)]">
            {data.footer.creditName} · {data.footer.location}
          </span>
        </div>
      );
  }
}

interface SortableWireframeBlockProps {
  id: VinitSectionId;
  data: VinitTemplateData;
  pinned: boolean;
  isSelected: boolean;
  onSelect: () => void;
  onEditContent: () => void;
  onHide: () => void;
}

function SortableWireframeBlock({
  id,
  data,
  pinned,
  isSelected,
  onSelect,
  onEditContent,
  onHide,
}: SortableWireframeBlockProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id, disabled: pinned });

  const meta = VINIT_SECTIONS_META.find((m) => m.id === id);
  if (!meta) return null;

  const Icon = SECTION_ICONS[id] ?? LayoutTemplate;
  const countLabel = getCountLabel(id, data);

  return (
    <div
      ref={setNodeRef}
      data-section-id={id}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`group rounded-[11px] border bg-[var(--ed-surface)] p-3.5 transition-all ${
        isDragging
          ? "z-20 border-[var(--ed-selection)] shadow-xl ring-2 ring-[var(--ed-selection)]/30"
          : isSelected
            ? "border-[var(--ed-selection)] ring-2 ring-[var(--ed-selection)]/20"
            : "border-[var(--ed-border)] hover:border-[var(--ed-border-strong)]"
      }`}
    >
      {/* Block Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {pinned ? (
            <span
              title="Pinned position"
              className="inline-flex h-6 w-5 shrink-0 items-center justify-center rounded text-[var(--color-text-muted)] opacity-50"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
            </span>
          ) : (
            <button
              type="button"
              aria-label={`Drag to reorder ${meta.label}`}
              title="Drag to reorder"
              {...attributes}
              {...listeners}
              onClick={(e) => e.stopPropagation()}
              className="inline-flex h-6 w-5 shrink-0 cursor-grab items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] active:cursor-grabbing"
            >
              <GripVertical className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <span
            className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
              isSelected
                ? "border-[var(--ed-selection)]/30 bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]"
                : "border-[var(--ed-border)] bg-[var(--ed-canvas-bg)] text-[var(--color-text-muted)]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={1.85} />
          </span>

          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-[13px] font-semibold text-[var(--color-text-heading)]">
              {meta.label}
            </span>
            {countLabel && (
              <span className="shrink-0 rounded-full border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--color-text-muted)]">
                {countLabel}
              </span>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditContent();
            }}
            className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)] px-2 text-[11px] font-medium text-[var(--color-text-secondary)] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:border-[var(--ed-selection)] hover:text-[var(--ed-selection)]"
          >
            <PencilLine className="h-3 w-3" aria-hidden="true" />
            <span>Edit</span>
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onHide();
            }}
            aria-label={`Hide ${meta.label}`}
            title="Hide section"
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
          >
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Low-Fi Blueprint Schematic */}
      <SectionSchematic id={id} data={data} />
    </div>
  );
}

interface WireframeViewProps {
  data: VinitTemplateData;
  pageSlug: string;
  selectedSectionId: VinitSectionId | null;
  onSelectSection: (id: VinitSectionId) => void;
  onEditInContentMode: (id: VinitSectionId) => void;
  onReorderSections: (nextOrder: VinitSectionId[]) => void;
  onToggleSectionVisibility: (id: VinitSectionId) => void;
}

export function WireframeView({
  data,
  pageSlug,
  selectedSectionId,
  onSelectSection,
  onEditInContentMode,
  onReorderSections,
  onToggleSectionVisibility,
}: WireframeViewProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const hiddenSet = new Set(data.hiddenSections);
  const visibleOrder = data.sectionOrder.filter((id) => !hiddenSet.has(id));
  const pinnedTop = visibleOrder.filter((id) => id === "navbar");
  const pinnedBottom = visibleOrder.filter((id) => id === "footer");
  const visibleMiddle = visibleOrder.filter(
    (id) => id !== "navbar" && id !== "footer"
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = data.sectionOrder.indexOf(active.id as VinitSectionId);
    const newIdx = data.sectionOrder.indexOf(over.id as VinitSectionId);
    if (oldIdx === -1 || newIdx === -1) return;
    onReorderSections(arrayMove(data.sectionOrder, oldIdx, newIdx));
  };

  return (
    <div className="w-full max-w-[760px]">
      {/* Blueprint Artboard Header */}
      <div className="mb-2.5 flex items-center justify-between px-1 font-mono text-[11px] text-[var(--color-text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--ed-selection)]" />
          <span>bragpage.dev/{pageSlug}</span>
          <span className="opacity-50">·</span>
          <span>Wireframe Blueprint</span>
        </span>
        <span>
          {visibleOrder.length} active · Drag blocks to reorder
        </span>
      </div>

      {/* Main Blueprint Frame */}
      <div className="space-y-2.5 rounded-[16px] border border-[var(--ed-border-strong)] bg-[var(--ed-panel-bg)]/90 p-4 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.28)]">
        {pinnedTop.map((id) => (
          <SortableWireframeBlock
            key={id}
            id={id}
            data={data}
            pinned
            isSelected={selectedSectionId === id}
            onSelect={() => onSelectSection(id)}
            onEditContent={() => onEditInContentMode(id)}
            onHide={() => onToggleSectionVisibility(id)}
          />
        ))}

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={visibleMiddle}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-2.5">
              {visibleMiddle.map((id) => (
                <SortableWireframeBlock
                  key={id}
                  id={id}
                  data={data}
                  pinned={false}
                  isSelected={selectedSectionId === id}
                  onSelect={() => onSelectSection(id)}
                  onEditContent={() => onEditInContentMode(id)}
                  onHide={() => onToggleSectionVisibility(id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>

        {pinnedBottom.map((id) => (
          <SortableWireframeBlock
            key={id}
            id={id}
            data={data}
            pinned
            isSelected={selectedSectionId === id}
            onSelect={() => onSelectSection(id)}
            onEditContent={() => onEditInContentMode(id)}
            onHide={() => onToggleSectionVisibility(id)}
          />
        ))}
      </div>

      {/* Hidden Sections Tray */}
      {data.hiddenSections.length > 0 && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="mt-4 rounded-[12px] border border-dashed border-[var(--ed-border-strong)] bg-[var(--ed-surface)]/70 p-3"
        >
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
            Hidden sections ({data.hiddenSections.length})
          </p>
          <div className="flex flex-wrap gap-2">
            {data.hiddenSections.map((id) => {
              const meta = VINIT_SECTIONS_META.find((m) => m.id === id);
              if (!meta) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onToggleSectionVisibility(id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 py-1 text-[12px] font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--ed-selection)] hover:text-[var(--ed-selection)]"
                >
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Restore {meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
