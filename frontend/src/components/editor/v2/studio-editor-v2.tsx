"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import {
  GripVertical,
  Minus,
  PencilLine,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  EditorTopBar,
  type EditorMode,
  type SaveStatus,
  type ViewportMode,
} from "@/components/editor/editor-topbar";
import {
  EmptySlotDropZone,
  SortableCanvasSection,
} from "@/components/editor/v2/studio-canvas-slot";
import { StudioInspectorPanel } from "@/components/editor/v2/studio-inspector-panel";
import {
  StudioLeftPanel,
  V2_SECTION_ICONS,
  type PaletteDragData,
} from "@/components/editor/v2/studio-left-panel";
import {
  SECTION_REGISTRY,
  createEmptySlot,
  createFilledSection,
  getVariantDefinition,
} from "@/components/portfolio/registry";
import { PortfolioRenderer } from "@/components/renderer/portfolio-renderer";
import { generateArchitectures } from "@/lib/architecture-generator";
import type { AuthUser } from "@/lib/auth";
import { updatePortfolio, type PortfolioDetail } from "@/lib/portfolios";
import { useEditorStore } from "@/store/editor-store";
import {
  isEmptySlot,
  normalizePortfolioLayout,
  type PortfolioDocument,
  type SectionType,
} from "@/types/portfolio";

const VIEWPORT_WIDTHS: Record<ViewportMode, { width: number; label: string }> = {
  desktop: { width: 920, label: "Desktop · 920px" },
  tablet: { width: 720, label: "Tablet · 720px" },
  mobile: { width: 390, label: "Mobile · 390px" },
};

const ZOOM_STEPS = [75, 90, 100, 115] as const;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return Boolean(
    target.closest("[contenteditable='true'], [contenteditable='plaintext-only']")
  );
}

function stripLayerPrefix(id: string): string {
  return id.startsWith("layer::") ? id.slice("layer::".length) : id;
}

function CanvasRootDropArea({
  children,
  hasActivePaletteDrag,
}: {
  children: React.ReactNode;
  hasActivePaletteDrag: boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: "canvas-root",
    data: { source: "canvas-root" },
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[560px] w-full transition-shadow ${
        isOver && hasActivePaletteDrag
          ? "ring-2 ring-[var(--ed-selection)]"
          : ""
      }`}
    >
      {children}
    </div>
  );
}

export interface StudioEditorV2Props {
  initialPortfolio: PortfolioDetail;
  initialDocument: PortfolioDocument;
  user: AuthUser;
}

export function StudioEditorV2({
  initialPortfolio,
  initialDocument,
  user,
}: StudioEditorV2Props) {
  const doc = useEditorStore((s) => s.document);
  const selectedSectionId = useEditorStore((s) => s.selectedSectionId);
  const hoveredSectionId = useEditorStore((s) => s.hoveredSectionId);
  const setDocument = useEditorStore((s) => s.setDocument);
  const selectSection = useEditorStore((s) => s.selectSection);
  const setHoveredSection = useEditorStore((s) => s.setHoveredSection);
  const addSection = useEditorStore((s) => s.addSection);
  const insertSectionAt = useEditorStore((s) => s.insertSectionAt);
  const fillSlot = useEditorStore((s) => s.fillSlot);
  const swapVariant = useEditorStore((s) => s.swapVariant);
  const clearSlot = useEditorStore((s) => s.clearSlot);
  const removeSection = useEditorStore((s) => s.removeSection);
  const toggleSectionVisibility = useEditorStore(
    (s) => s.toggleSectionVisibility
  );
  const reorderSections = useEditorStore((s) => s.reorderSections);
  const updateSectionProps = useEditorStore((s) => s.updateSectionProps);
  const updateLayout = useEditorStore((s) => s.updateLayout);
  const updateTheme = useEditorStore((s) => s.updateTheme);
  const updateMeta = useEditorStore((s) => s.updateMeta);

  const [title, setTitle] = useState(initialPortfolio.title);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [editorMode, setEditorMode] = useState<EditorMode>("content");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [zoom, setZoom] = useState<number>(100);
  const [leftTab, setLeftTab] = useState<"layers" | "components">("components");
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [mobileDrawer, setMobileDrawer] = useState<"left" | "right" | null>(
    null
  );
  const [copiedShare, setCopiedShare] = useState(false);

  // Undo/redo availability synced from Zundo temporal store
  const [historyMeta, setHistoryMeta] = useState({
    canUndo: false,
    canRedo: false,
  });

  // Active DnD state for DragOverlay & matching slot highlights
  const [activePaletteDrag, setActivePaletteDrag] =
    useState<PaletteDragData | null>(null);
  const [activeReorderLabel, setActiveReorderLabel] = useState<string | null>(
    null
  );
  const [overTargetId, setOverTargetId] = useState<string | null>(null);

  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const titleRef = useRef(title);
  const rememberedPanelsRef = useRef({ left: true, right: true });

  useEffect(() => {
    titleRef.current = title;
  }, [title]);

  // Hydrate Zustand store once for this portfolio
  useEffect(() => {
    hydratedRef.current = false;
    setDocument(initialDocument);
    useEditorStore.temporal.getState().clear();
    const firstEmpty = initialDocument.sections.find(isEmptySlot);
    selectSection(firstEmpty?.id ?? initialDocument.sections[0]?.id ?? null);
    // Enable auto-save on subsequent edits
    const raf = requestAnimationFrame(() => {
      hydratedRef.current = true;
    });
    return () => cancelAnimationFrame(raf);
  }, [initialDocument, setDocument, selectSection]);

  // Track Zundo undo/redo availability via subscription callback
  useEffect(() => {
    const syncHistory = () => {
      const { pastStates, futureStates } = useEditorStore.temporal.getState();
      setHistoryMeta({
        canUndo: pastStates.length > 0,
        canRedo: futureStates.length > 0,
      });
    };
    return useEditorStore.temporal.subscribe(syncHistory);
  }, []);

  // Debounced auto-save whenever `doc` changes after initial hydration
  const persistNow = useCallback(
    (nextDoc: PortfolioDocument, nextTitle: string) => {
      setSaveStatus("saving");
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(async () => {
        try {
          await updatePortfolio(initialPortfolio.id, {
            title: nextTitle,
            draft_content: nextDoc as unknown as Record<string, unknown>,
          });
          setSaveStatus("saved");
        } catch {
          setSaveStatus("error");
        }
      }, 700);
    },
    [initialPortfolio.id]
  );

  useEffect(() => {
    if (!hydratedRef.current) return;
    persistNow(doc, titleRef.current);
  }, [doc, persistNow]);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const handleTitleChange = useCallback(
    (nextTitle: string) => {
      setTitle(nextTitle);
      titleRef.current = nextTitle;
      updateMeta({ title: nextTitle });
      persistNow(
        {
          ...useEditorStore.getState().document,
          meta: {
            ...useEditorStore.getState().document.meta,
            title: nextTitle,
          },
        },
        nextTitle
      );
    },
    [persistNow, updateMeta]
  );

  const handleUndo = useCallback(() => {
    useEditorStore.temporal.getState().undo();
  }, []);

  const handleRedo = useCallback(() => {
    useEditorStore.temporal.getState().redo();
  }, []);

  const handleChangeEditorMode = useCallback(
    (nextMode: EditorMode) => {
      if (nextMode === "preview" && editorMode !== "preview") {
        rememberedPanelsRef.current = { left: leftOpen, right: rightOpen };
        setLeftOpen(false);
        setRightOpen(false);
        setMobileDrawer(null);
      } else if (nextMode !== "preview" && editorMode === "preview") {
        setLeftOpen(rememberedPanelsRef.current.left);
        setRightOpen(rememberedPanelsRef.current.right);
      }
      setEditorMode(nextMode);
    },
    [editorMode, leftOpen, rightOpen]
  );

  // Keyboard shortcuts (1/2/3 modes, Ctrl/Cmd+Z undo/redo, Escape deselect)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (!mod && !e.altKey) {
        if (e.key === "1") handleChangeEditorMode("wireframe");
        else if (e.key === "2") handleChangeEditorMode("content");
        else if (e.key === "3") handleChangeEditorMode("preview");
        else if (e.key === "Escape") selectSection(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleChangeEditorMode, handleRedo, handleUndo, selectSection]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const sortedSections = useMemo(
    () => [...doc.sections].sort((a, b) => a.order - b.order),
    [doc.sections]
  );

  const selectedSection = useMemo(
    () => sortedSections.find((s) => s.id === selectedSectionId) ?? null,
    [sortedSections, selectedSectionId]
  );

  const handleFillSlotWithDefaults = useCallback(
    (sectionId: string, sectionType: SectionType, variantId: string) => {
      const def = SECTION_REGISTRY[sectionType];
      const variantDef = getVariantDefinition(sectionType, variantId);
      fillSlot(
        sectionId,
        variantId,
        def.defaultSampleProps() as unknown as Record<string, unknown>,
        variantDef?.defaultVariantOptions
      );
    },
    [fillSlot]
  );

  const handleSwapVariantWithDefaults = useCallback(
    (sectionId: string, sectionType: SectionType, variantId: string) => {
      const variantDef = getVariantDefinition(sectionType, variantId);
      swapVariant(sectionId, variantId, variantDef?.defaultVariantOptions);
    },
    [swapVariant]
  );

  const handleApplyVariantClick = useCallback(
    (sectionType: SectionType, variantId: string) => {
      // 1. If currently selected section is a matching empty slot, fill it
      if (
        selectedSection &&
        selectedSection.type === sectionType &&
        isEmptySlot(selectedSection)
      ) {
        handleFillSlotWithDefaults(selectedSection.id, sectionType, variantId);
        return;
      }
      // 2. Otherwise fill the first matching empty slot on the canvas
      const matchingEmpty = sortedSections.find(
        (s) => s.type === sectionType && isEmptySlot(s)
      );
      if (matchingEmpty) {
        handleFillSlotWithDefaults(matchingEmpty.id, sectionType, variantId);
        return;
      }
      // 3. If selected section matches type and is already filled, swap variant losslessly
      if (selectedSection && selectedSection.type === sectionType) {
        handleSwapVariantWithDefaults(
          selectedSection.id,
          sectionType,
          variantId
        );
        return;
      }
      // 4. Otherwise insert a new filled section cleanly
      addSection(
        createFilledSection(sectionType, variantId, sortedSections.length)
      );
    },
    [
      selectedSection,
      sortedSections,
      handleFillSlotWithDefaults,
      handleSwapVariantWithDefaults,
      addSection,
    ]
  );

  const handleAutoFillEmptySlots = useCallback(() => {
    const layout = normalizePortfolioLayout(doc.layout);
    const blueprints = generateArchitectures({
      selectedSections: sortedSections
        .map((s) => s.type)
        .filter((t) => t !== "navigation"),
    });
    const matchedBlueprint =
      blueprints.find((b) => b.id === layout.architectureId) ?? blueprints[0];

    const filledSections = sortedSections.map((section) => {
      if (!isEmptySlot(section)) return section;
      const def = SECTION_REGISTRY[section.type];
      const preferredVariant =
        matchedBlueprint?.recommendedVariants[section.type] ??
        def.variants[0]?.id ??
        null;
      if (!preferredVariant) return section;
      const variantDef = getVariantDefinition(section.type, preferredVariant);
      return {
        ...section,
        variant: preferredVariant,
        props:
          section.props && Object.keys(section.props).length > 0
            ? section.props
            : (def.defaultSampleProps() as unknown as Record<string, unknown>),
        variantOptions: {
          ...(variantDef?.defaultVariantOptions ?? {}),
          ...(section.variantOptions ?? {}),
        },
      };
    });

    setDocument({
      ...doc,
      sections: filledSections,
    });
  }, [doc, sortedSections, setDocument]);

  const handleDragStart = useCallback(
    (event: DragStartEvent) => {
      const data = event.active.data.current as
        | PaletteDragData
        | { source?: string; sectionId?: string; sectionType?: SectionType }
        | undefined;

      if (data?.source === "palette" && "variantId" in data) {
        setActivePaletteDrag(data);
        setActiveReorderLabel(null);
      } else if (data?.sectionType) {
        setActivePaletteDrag(null);
        setActiveReorderLabel(SECTION_REGISTRY[data.sectionType].label);
      }
    },
    []
  );

  const handleDragOver = useCallback((event: DragOverEvent) => {
    setOverTargetId(event.over ? String(event.over.id) : null);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActivePaletteDrag(null);
      setActiveReorderLabel(null);
      setOverTargetId(null);

      if (!over) return;

      const activeData = active.data.current as
        | PaletteDragData
        | { source?: string; sectionId?: string }
        | undefined;

      // Case A: Dropping a new component variant from the Left Components Palette
      if (activeData?.source === "palette" && "variantId" in activeData) {
        const overId = stripLayerPrefix(String(over.id));
        const targetSection = sortedSections.find((s) => s.id === overId);

        if (
          targetSection &&
          isEmptySlot(targetSection) &&
          targetSection.type === activeData.sectionType
        ) {
          handleFillSlotWithDefaults(
            targetSection.id,
            activeData.sectionType,
            activeData.variantId
          );
          return;
        }

        const insertIndex = targetSection
          ? sortedSections.findIndex((s) => s.id === targetSection.id)
          : sortedSections.length;

        insertSectionAt(
          createFilledSection(
            activeData.sectionType,
            activeData.variantId,
            insertIndex
          ),
          insertIndex
        );
        return;
      }

      // Case B: Reordering existing sections (via Canvas handle or Layers list)
      const activeSectionId = stripLayerPrefix(String(active.id));
      const overSectionId = stripLayerPrefix(String(over.id));
      if (
        activeSectionId !== overSectionId &&
        overSectionId !== "canvas-root"
      ) {
        reorderSections(activeSectionId, overSectionId);
      }
    },
    [
      sortedSections,
      handleFillSlotWithDefaults,
      insertSectionAt,
      reorderSections,
    ]
  );

  const handleMoveSectionByDelta = useCallback(
    (sectionId: string, delta: -1 | 1) => {
      const idx = sortedSections.findIndex((s) => s.id === sectionId);
      const target = sortedSections[idx + delta];
      if (!target) return;
      reorderSections(sectionId, target.id);
    },
    [sortedSections, reorderSections]
  );

  const handleShare = async () => {
    const slug = initialPortfolio.slug || user.username;
    try {
      await navigator.clipboard.writeText(`https://bragpage.dev/${slug}`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const canvasWidth = VIEWPORT_WIDTHS[viewport].width;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex h-screen flex-col overflow-hidden bg-[var(--ed-canvas-bg)] text-[var(--color-text-primary)]">
        {/* Unified 44px Figma Top Bar (identical to v1 template editor) */}
        <EditorTopBar
          title={title}
          onChangeTitle={handleTitleChange}
          canEditTitle
          saveStatus={saveStatus}
          editorMode={editorMode}
          onChangeEditorMode={handleChangeEditorMode}
          viewport={viewport}
          onChangeViewport={setViewport}
          portfolioMode={doc.theme.mode}
          onTogglePortfolioMode={() =>
            updateTheme({
              mode: doc.theme.mode === "dark" ? "light" : "dark",
            })
          }
          leftOpen={leftOpen}
          onToggleLeft={() => {
            if (typeof window !== "undefined" && window.innerWidth < 1024) {
              setMobileDrawer((d) => (d === "left" ? null : "left"));
            } else {
              setLeftOpen((v) => !v);
            }
          }}
          rightOpen={rightOpen}
          onToggleRight={() => {
            if (typeof window !== "undefined" && window.innerWidth < 1024) {
              setMobileDrawer((d) => (d === "right" ? null : "right"));
            } else {
              setRightOpen((v) => !v);
            }
          }}
          canUndo={historyMeta.canUndo}
          canRedo={historyMeta.canRedo}
          onUndo={handleUndo}
          onRedo={handleRedo}
          copiedShare={copiedShare}
          onShare={handleShare}
        />

        {/* 3-Pane Studio Workspace */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Desktop Left Panel: Layers | Components */}
          {leftOpen && editorMode !== "preview" && (
            <div className="hidden h-full w-[264px] shrink-0 lg:block">
              <StudioLeftPanel
                sections={sortedSections}
                selectedSectionId={selectedSectionId}
                activeTab={leftTab}
                onChangeTab={setLeftTab}
                onSelectSection={(id) => selectSection(id)}
                onToggleVisible={toggleSectionVisibility}
                onRemoveSection={removeSection}
                onAddEmptySection={(type) =>
                  addSection(createEmptySlot(type, sortedSections.length))
                }
                onApplyVariantClick={handleApplyVariantClick}
                onAutoFillEmptySlots={handleAutoFillEmptySlots}
              />
            </div>
          )}

          {/* Center Dotted Infinite-Style Canvas */}
          <main
            aria-label="Portfolio canvas"
            onClick={() => selectSection(null)}
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--ed-canvas-dot) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
            className="bp-scroll relative flex-1 overflow-auto p-6 pb-20"
          >
            {/* Viewport Frame Container */}
            <div
              className="mx-auto transition-[width] duration-200 ease-[var(--ease-out-ui)]"
              style={{
                width: `${canvasWidth}px`,
                transform: zoom === 100 ? undefined : `scale(${zoom / 100})`,
                transformOrigin: "top center",
              }}
            >
              {/* Subtle Canvas Artboard Header */}
              <div className="mb-2 flex items-center justify-between px-1 text-[11px] font-medium text-[var(--color-text-muted)]">
                <span className="font-mono">
                  bragpage.dev/{initialPortfolio.slug}
                </span>
                <span className="font-mono tabular-nums">
                  {VIEWPORT_WIDTHS[viewport].label}
                </span>
              </div>

              {/* Artboard Surface */}
              <div className="overflow-hidden rounded-[14px] border border-[var(--ed-border-strong)] shadow-[0_24px_64px_-24px_rgba(0,0,0,0.45)]">
                {editorMode === "wireframe" ? (
                  <CanvasRootDropArea
                    hasActivePaletteDrag={activePaletteDrag !== null}
                  >
                    <div className="min-h-[560px] space-y-2.5 bg-[var(--ed-surface)] p-6">
                      <div className="mb-4 flex items-center justify-between border-b border-[var(--ed-border)] pb-3">
                        <div>
                          <h2 className="text-[14px] font-bold text-[var(--color-text-heading)]">
                            Architecture wireframe
                          </h2>
                          <p className="text-[12px] text-[var(--color-text-muted)]">
                            Reorder sections, inspect slots, or drag components
                            directly from the Components tab.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleChangeEditorMode("content");
                          }}
                          className="bp-btn-secondary bp-btn-xs"
                        >
                          <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit content</span>
                        </button>
                      </div>

                      <SortableContext
                        items={sortedSections.map((s) => s.id)}
                        strategy={verticalListSortingStrategy}
                      >
                        <div className="mx-auto max-w-[640px] space-y-2.5">
                          {sortedSections.map((section, idx) => {
                            const def = SECTION_REGISTRY[section.type];
                            const Icon = V2_SECTION_ICONS[section.type];
                            const empty = isEmptySlot(section);
                            return (
                              <SortableCanvasSection
                                key={section.id}
                                section={section}
                                index={idx}
                                totalCount={sortedSections.length}
                                isSelected={section.id === selectedSectionId}
                                isHovered={section.id === hoveredSectionId}
                                activePaletteDrag={activePaletteDrag}
                                onSelect={() => selectSection(section.id)}
                                onHover={(h) =>
                                  setHoveredSection(h ? section.id : null)
                                }
                                onMove={(d) =>
                                  handleMoveSectionByDelta(section.id, d)
                                }
                                onToggleVisible={() =>
                                  toggleSectionVisibility(section.id)
                                }
                                onClearSlot={() => clearSlot(section.id)}
                                onRemove={() => removeSection(section.id)}
                                onInspect={() => setRightOpen(true)}
                              >
                                <div
                                  className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
                                    empty
                                      ? "border-dashed border-[var(--ed-border-strong)] bg-[var(--ed-panel-bg)]/60"
                                      : "border-[var(--ed-border)] bg-[var(--ed-surface-elevated)]"
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <Icon
                                      className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]"
                                      aria-hidden="true"
                                    />
                                    <div className="min-w-0">
                                      <p className="truncate text-[13px] font-semibold text-[var(--color-text-heading)]">
                                        {def.label}
                                      </p>
                                      <p className="truncate text-[11.5px] text-[var(--color-text-muted)]">
                                        {empty
                                          ? "Empty slot — drop or pick a variant"
                                          : def.variants.find(
                                              (v) => v.id === section.variant
                                            )?.label ?? section.variant}
                                      </p>
                                    </div>
                                  </div>
                                  <span className="shrink-0 rounded-md border border-[var(--ed-border)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--color-text-muted)]">
                                    {empty ? "empty" : section.variant}
                                  </span>
                                </div>
                              </SortableCanvasSection>
                            );
                          })}
                        </div>
                      </SortableContext>
                    </div>
                  </CanvasRootDropArea>
                ) : editorMode === "preview" ? (
                  <PortfolioRenderer
                    document={doc}
                    mode="public"
                    onToggleThemeMode={() =>
                      updateTheme({
                        mode: doc.theme.mode === "dark" ? "light" : "dark",
                      })
                    }
                  />
                ) : (
                  <CanvasRootDropArea
                    hasActivePaletteDrag={activePaletteDrag !== null}
                  >
                    <SortableContext
                      items={sortedSections.map((s) => s.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <PortfolioRenderer
                        document={doc}
                        mode="editor"
                        onToggleThemeMode={() =>
                          updateTheme({
                            mode: doc.theme.mode === "dark" ? "light" : "dark",
                          })
                        }
                        renderEmptySlot={(section) => (
                          <EmptySlotDropZone
                            section={section}
                            isSelected={section.id === selectedSectionId}
                            activePaletteDrag={activePaletteDrag}
                            isOver={overTargetId === section.id}
                            onSelect={() => selectSection(section.id)}
                            onQuickFill={(variantId) =>
                              handleFillSlotWithDefaults(
                                section.id,
                                section.type,
                                variantId
                              )
                            }
                            onBrowseComponents={() => {
                              selectSection(section.id);
                              setLeftTab("components");
                              setLeftOpen(true);
                            }}
                          />
                        )}
                        renderSectionWrapper={(section, content, index) => (
                          <SortableCanvasSection
                            section={section}
                            index={index}
                            totalCount={sortedSections.length}
                            isSelected={section.id === selectedSectionId}
                            isHovered={section.id === hoveredSectionId}
                            activePaletteDrag={activePaletteDrag}
                            onSelect={() => selectSection(section.id)}
                            onHover={(h) =>
                              setHoveredSection(h ? section.id : null)
                            }
                            onMove={(d) =>
                              handleMoveSectionByDelta(section.id, d)
                            }
                            onToggleVisible={() =>
                              toggleSectionVisibility(section.id)
                            }
                            onClearSlot={() => clearSlot(section.id)}
                            onRemove={() => removeSection(section.id)}
                            onInspect={() => {
                              selectSection(section.id);
                              if (
                                typeof window !== "undefined" &&
                                window.innerWidth < 1024
                              ) {
                                setMobileDrawer("right");
                              } else {
                                setRightOpen(true);
                              }
                            }}
                          >
                            {content}
                          </SortableCanvasSection>
                        )}
                      />
                    </SortableContext>
                  </CanvasRootDropArea>
                )}
              </div>
            </div>

            {/* Bottom Floating Zoom Pill */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="fixed bottom-4 left-1/2 z-30 inline-flex -translate-x-1/2 items-center gap-1 rounded-full border border-[var(--ed-border-strong)] bg-[var(--ed-bar-bg)]/95 px-2 py-1 text-[11.5px] font-medium shadow-lg backdrop-blur-md"
            >
              <button
                type="button"
                aria-label="Zoom out"
                onClick={() => {
                  const idx = ZOOM_STEPS.indexOf(
                    zoom as (typeof ZOOM_STEPS)[number]
                  );
                  if (idx > 0) setZoom(ZOOM_STEPS[idx - 1]);
                }}
                disabled={zoom <= ZOOM_STEPS[0]}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] disabled:opacity-35"
              >
                <Minus className="h-3 w-3" aria-hidden="true" />
              </button>
              <span className="w-10 text-center font-mono tabular-nums text-[var(--color-text-heading)]">
                {zoom}%
              </span>
              <button
                type="button"
                aria-label="Zoom in"
                onClick={() => {
                  const idx = ZOOM_STEPS.indexOf(
                    zoom as (typeof ZOOM_STEPS)[number]
                  );
                  if (idx >= 0 && idx < ZOOM_STEPS.length - 1) {
                    setZoom(ZOOM_STEPS[idx + 1]);
                  }
                }}
                disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] disabled:opacity-35"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
              </button>
              {zoom !== 100 && (
                <button
                  type="button"
                  onClick={() => setZoom(100)}
                  aria-label="Reset zoom to 100%"
                  className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
              <span
                aria-hidden="true"
                className="mx-1 h-3.5 w-px bg-[var(--ed-border)]"
              />
              <button
                type="button"
                onClick={() => {
                  selectSection(null);
                  setRightOpen(true);
                }}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
              >
                <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
                <span>Shell</span>
              </button>
            </div>
          </main>

          {/* Desktop Right Inspector Panel */}
          {rightOpen && editorMode !== "preview" && (
            <div className="hidden h-full w-[320px] shrink-0 lg:block">
              <StudioInspectorPanel
                document={doc}
                selectedSection={selectedSection}
                onFillSlot={(sectionId, variantId) => {
                  const sec = sortedSections.find((s) => s.id === sectionId);
                  if (sec) {
                    handleFillSlotWithDefaults(sectionId, sec.type, variantId);
                  }
                }}
                onSwapVariant={(sectionId, variantId) => {
                  const sec = sortedSections.find((s) => s.id === sectionId);
                  if (sec) {
                    handleSwapVariantWithDefaults(
                      sectionId,
                      sec.type,
                      variantId
                    );
                  }
                }}
                onClearSlot={clearSlot}
                onToggleVisible={toggleSectionVisibility}
                onRemoveSection={removeSection}
                onPatchSectionProps={updateSectionProps}
                onUpdateLayout={updateLayout}
                onUpdateTheme={updateTheme}
                onUpdateMeta={updateMeta}
              />
            </div>
          )}

          {/* Mobile Drawers */}
          {mobileDrawer && (
            <div className="fixed inset-0 z-40 flex lg:hidden">
              <div
                aria-hidden="true"
                onClick={() => setMobileDrawer(null)}
                className="fixed inset-0 bg-black/45 backdrop-blur-xs"
              />
              <div
                className={`relative z-10 h-full w-[min(86vw,320px)] shadow-2xl ${
                  mobileDrawer === "right" ? "ms-auto" : ""
                }`}
              >
                {mobileDrawer === "left" ? (
                  <StudioLeftPanel
                    sections={sortedSections}
                    selectedSectionId={selectedSectionId}
                    activeTab={leftTab}
                    onChangeTab={setLeftTab}
                    onSelectSection={(id) => {
                      selectSection(id);
                      setMobileDrawer(null);
                    }}
                    onToggleVisible={toggleSectionVisibility}
                    onRemoveSection={removeSection}
                    onAddEmptySection={(type) =>
                      addSection(createEmptySlot(type, sortedSections.length))
                    }
                    onApplyVariantClick={(type, variantId) => {
                      handleApplyVariantClick(type, variantId);
                      setMobileDrawer(null);
                    }}
                    onAutoFillEmptySlots={handleAutoFillEmptySlots}
                    onCloseMobile={() => setMobileDrawer(null)}
                  />
                ) : (
                  <StudioInspectorPanel
                    document={doc}
                    selectedSection={selectedSection}
                    onFillSlot={(sectionId, variantId) => {
                      const sec = sortedSections.find(
                        (s) => s.id === sectionId
                      );
                      if (sec) {
                        handleFillSlotWithDefaults(
                          sectionId,
                          sec.type,
                          variantId
                        );
                      }
                    }}
                    onSwapVariant={(sectionId, variantId) => {
                      const sec = sortedSections.find(
                        (s) => s.id === sectionId
                      );
                      if (sec) {
                        handleSwapVariantWithDefaults(
                          sectionId,
                          sec.type,
                          variantId
                        );
                      }
                    }}
                    onClearSlot={clearSlot}
                    onToggleVisible={toggleSectionVisibility}
                    onRemoveSection={removeSection}
                    onPatchSectionProps={updateSectionProps}
                    onUpdateLayout={updateLayout}
                    onUpdateTheme={updateTheme}
                    onUpdateMeta={updateMeta}
                    onCloseMobile={() => setMobileDrawer(null)}
                  />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detached DragOverlay Preview */}
      <DragOverlay dropAnimation={null}>
        {activePaletteDrag ? (
          <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--ed-selection)] bg-[var(--ed-surface-elevated)] px-3 py-2 text-[12px] font-semibold text-[var(--color-text-heading)] shadow-xl">
            <GripVertical
              className="h-3.5 w-3.5 text-[var(--ed-selection)]"
              aria-hidden="true"
            />
            <span>{activePaletteDrag.label}</span>
          </div>
        ) : activeReorderLabel ? (
          <div className="inline-flex items-center gap-2 rounded-lg border border-[var(--ed-border-strong)] bg-[var(--ed-surface-elevated)] px-3 py-1.5 text-[12px] font-semibold text-[var(--color-text-heading)] shadow-xl">
            <GripVertical
              className="h-3.5 w-3.5 text-[var(--color-text-muted)]"
              aria-hidden="true"
            />
            <span>{activeReorderLabel}</span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
