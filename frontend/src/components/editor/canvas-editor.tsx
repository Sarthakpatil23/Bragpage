"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  EyeOff,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import {
  TemplateSectionMeta,
  VinitDeveloperTemplate,
} from "@/components/portfolio/vinit/vinit-template";
import { AboutRichTextEditor } from "@/components/editor/rich-text-editor";
import {
  EditorMode,
  EditorTopBar,
  SaveStatus,
  ViewportMode,
} from "@/components/editor/editor-topbar";
import { LayersPanel } from "@/components/editor/layers-panel";
import { InspectorPanel } from "@/components/editor/inspector-panel";
import { WireframeView } from "@/components/editor/wireframe-view";
import { AuthUser, fetchCurrentUser } from "@/lib/auth";
import {
  PortfolioDetail,
  getPortfolio,
  updatePortfolio,
} from "@/lib/portfolios";
import {
  VINIT_DEVELOPER_PRESET,
  VinitSectionId,
  VinitTemplateData,
  hydrateVinitFromDocument,
  serializeVinitToDocument,
} from "@/templates/vinit-developer";

const VIEWPORT_WIDTHS: Record<ViewportMode, { width: number; label: string }> = {
  desktop: { width: 920, label: "Desktop · 920px" },
  tablet: { width: 720, label: "Tablet · 720px" },
  mobile: { width: 390, label: "Mobile · 390px" },
};

const ZOOM_STEPS = [75, 90, 100, 115] as const;
const MAX_HISTORY = 40;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("[contenteditable='true'], [contenteditable='plaintext-only']"));
}

export function CanvasEditor({ portfolioId }: { portfolioId: string }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const [title, setTitle] = useState("Minimal Developer (Template #1)");
  const [templateData, setTemplateData] = useState<VinitTemplateData>(() =>
    structuredClone(VINIT_DEVELOPER_PRESET)
  );
  const [past, setPast] = useState<VinitTemplateData[]>([]);
  const [future, setFuture] = useState<VinitTemplateData[]>([]);

  const [saveStatus, setSaveStatus] = useState<SaveStatus>(
    portfolioId === "preview" ? "preview" : "idle"
  );

  const [editorMode, setEditorMode] = useState<EditorMode>("content");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [zoom, setZoom] = useState<number>(100);
  const [selectedSectionId, setSelectedSectionId] =
    useState<VinitSectionId | null>("about");
  const [hoveredSectionId, setHoveredSectionId] =
    useState<VinitSectionId | null>(null);

  // Desktop docked panel state (remembered across Preview mode transitions)
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const savedPanelsRef = useRef<{ left: boolean; right: boolean }>({
    left: true,
    right: true,
  });

  // Mobile/tablet drawer state (< lg)
  const [mobileDrawer, setMobileDrawer] = useState<"left" | "right" | null>(
    null
  );
  const [copiedShare, setCopiedShare] = useState(false);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastHistoryPushRef = useRef<number>(0);
  const portfolioRef = useRef<PortfolioDetail | null>(null);
  const titleRef = useRef<string>(title);
  const canvasScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    portfolioRef.current = portfolio;
  }, [portfolio]);

  useEffect(() => {
    titleRef.current = title;
  }, [title]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const currentUser = await fetchCurrentUser();
        if (!active) return;
        if (!currentUser) {
          router.replace("/login");
          return;
        }
        setUser(currentUser);

        if (portfolioId !== "preview") {
          try {
            const detail = await getPortfolio(portfolioId);
            if (!active) return;
            setPortfolio(detail);
            setTitle(detail.title);
            setTemplateData(
              hydrateVinitFromDocument(detail.draft_content, detail.theme_mode)
            );
            setPast([]);
            setFuture([]);
            setSaveStatus("saved");
          } catch {
            setSaveStatus("preview");
          }
        }
        setLoading(false);
      } catch {
        if (active) router.replace("/login");
      }
    })();
    return () => {
      active = false;
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [portfolioId, router]);

  // Debounced auto-save to Neon Postgres
  const scheduleSave = useCallback(
    (nextData: VinitTemplateData, nextTitle?: string) => {
      const current = portfolioRef.current;
      if (!current) return;

      const effectiveTitle = nextTitle ?? titleRef.current;
      setSaveStatus("saving");
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

      saveTimerRef.current = setTimeout(async () => {
        try {
          const doc = serializeVinitToDocument(
            nextData,
            effectiveTitle,
            current.accent_color
          );
          await updatePortfolio(current.id, {
            title: effectiveTitle,
            draft_content: doc,
          });
          setSaveStatus("saved");
        } catch {
          setSaveStatus("error");
        }
      }, 700);
    },
    []
  );

  const handleDataChange = useCallback(
    (
      updater: (prev: VinitTemplateData) => VinitTemplateData,
      options?: { recordHistory?: "immediate" | "coalesce" }
    ) => {
      const mode = options?.recordHistory ?? "coalesce";
      setTemplateData((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;

        const now = Date.now();
        const shouldPush =
          mode === "immediate" || now - lastHistoryPushRef.current > 900;
        if (shouldPush) {
          lastHistoryPushRef.current = now;
          setPast((h) => [...h.slice(-(MAX_HISTORY - 1)), prev]);
          setFuture([]);
        }

        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const handleTitleChange = useCallback(
    (nextTitle: string) => {
      setTitle(nextTitle);
      titleRef.current = nextTitle;
      setTemplateData((curr) => {
        scheduleSave(curr, nextTitle);
        return curr;
      });
    },
    [scheduleSave]
  );

  const handleUndo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setTemplateData((current) => {
        setFuture((prevFuture) => [current, ...prevFuture.slice(0, MAX_HISTORY - 1)]);
        scheduleSave(previous);
        return previous;
      });
      return prevPast.slice(0, -1);
    });
  }, [scheduleSave]);

  const handleRedo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setTemplateData((current) => {
        setPast((prevPast) => [...prevPast.slice(-(MAX_HISTORY - 1)), current]);
        scheduleSave(next);
        return next;
      });
      return prevFuture.slice(1);
    });
  }, [scheduleSave]);

  const handleChangeEditorMode = useCallback(
    (nextMode: EditorMode) => {
      setEditorMode((prev) => {
        if (prev === nextMode) return prev;
        if (nextMode === "preview") {
          savedPanelsRef.current = { left: leftOpen, right: rightOpen };
          setLeftOpen(false);
          setRightOpen(false);
          setMobileDrawer(null);
        } else if (prev === "preview") {
          setLeftOpen(savedPanelsRef.current.left);
          setRightOpen(savedPanelsRef.current.right);
        }
        return nextMode;
      });
    },
    [leftOpen, rightOpen]
  );

  const handleTogglePortfolioMode = useCallback(() => {
    handleDataChange(
      (prev) => ({
        ...prev,
        mode: prev.mode === "dark" ? "light" : "dark",
      }),
      { recordHistory: "immediate" }
    );
  }, [handleDataChange]);

  const handleAboutBioChange = useCallback(
    (bioHtml: string) => {
      handleDataChange((prev) => ({
        ...prev,
        hero: { ...prev.hero, bioHtml },
      }));
    },
    [handleDataChange]
  );

  const handleReorderSections = useCallback(
    (nextOrder: VinitSectionId[]) => {
      handleDataChange(
        (prev) => ({
          ...prev,
          sectionOrder: nextOrder,
        }),
        { recordHistory: "immediate" }
      );
    },
    [handleDataChange]
  );

  const handleMoveSection = useCallback(
    (id: VinitSectionId, delta: -1 | 1) => {
      if (id === "navbar" || id === "footer") return;
      handleDataChange(
        (prev) => {
          const order = [...prev.sectionOrder];
          const idx = order.indexOf(id);
          if (idx === -1) return prev;
          const target = idx + delta;
          if (target < 0 || target >= order.length) return prev;
          if (order[target] === "navbar" || order[target] === "footer") {
            return prev;
          }
          const [moved] = order.splice(idx, 1);
          order.splice(target, 0, moved);
          return { ...prev, sectionOrder: order };
        },
        { recordHistory: "immediate" }
      );
    },
    [handleDataChange]
  );

  const handleToggleSectionVisibility = useCallback(
    (id: VinitSectionId) => {
      handleDataChange(
        (prev) => {
          const exists = prev.hiddenSections.includes(id);
          const hiddenSections = exists
            ? prev.hiddenSections.filter((s) => s !== id)
            : [...prev.hiddenSections, id];
          return { ...prev, hiddenSections };
        },
        { recordHistory: "immediate" }
      );
    },
    [handleDataChange]
  );

  const scrollToSection = useCallback((id: VinitSectionId) => {
    const container = canvasScrollRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(
      `[data-section-id="${id}"]`
    );
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, []);

  const handleSelectSection = useCallback(
    (id: VinitSectionId | null, scroll = false) => {
      setSelectedSectionId(id);
      if (id && scroll) {
        requestAnimationFrame(() => scrollToSection(id));
      }
    },
    [scrollToSection]
  );

  const handleEditInContentMode = useCallback(
    (id: VinitSectionId) => {
      setSelectedSectionId(id);
      handleChangeEditorMode("content");
      requestAnimationFrame(() => {
        setTimeout(() => scrollToSection(id), 40);
      });
    },
    [handleChangeEditorMode, scrollToSection]
  );

  const handleToggleLeftPanel = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileDrawer((prev) => (prev === "left" ? null : "left"));
      return;
    }
    setLeftOpen((prev) => !prev);
  }, []);

  const handleToggleRightPanel = useCallback(() => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileDrawer((prev) => (prev === "right" ? null : "right"));
      return;
    }
    setRightOpen((prev) => !prev);
  }, []);

  // Global Figma-style keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      // Cmd/Ctrl + \ toggles both side panels (Figma Focus Mode)
      if (mod && e.key === "\\") {
        e.preventDefault();
        if (editorMode === "preview") return;
        const anyOpen = leftOpen || rightOpen;
        setLeftOpen(!anyOpen);
        setRightOpen(!anyOpen);
        return;
      }

      if (e.key === "Escape") {
        if (mobileDrawer) {
          setMobileDrawer(null);
        } else if (!isTypingTarget(e.target)) {
          setSelectedSectionId(null);
        }
        return;
      }

      if (isTypingTarget(e.target)) return;

      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if (!mod && !e.altKey) {
        if (e.key === "1") handleChangeEditorMode("wireframe");
        else if (e.key === "2") handleChangeEditorMode("content");
        else if (e.key === "3") handleChangeEditorMode("preview");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    editorMode,
    leftOpen,
    rightOpen,
    mobileDrawer,
    handleUndo,
    handleRedo,
    handleChangeEditorMode,
  ]);

  const handleStepZoom = (delta: number) => {
    const idx = ZOOM_STEPS.findIndex((z) => z === zoom);
    const nextIdx = Math.max(
      0,
      Math.min(ZOOM_STEPS.length - 1, (idx === -1 ? 2 : idx) + delta)
    );
    setZoom(ZOOM_STEPS[nextIdx]);
  };

  const handleShare = async () => {
    const slug = portfolio?.slug ?? user?.username ?? "yourname";
    try {
      await navigator.clipboard.writeText(`https://bragpage.dev/${slug}`);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  if (loading || !user) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--ed-canvas-bg)] text-[var(--color-text-muted)]">
        <div className="flex items-center gap-2.5 text-[14px] font-medium">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          <span>Opening canvas…</span>
        </div>
      </div>
    );
  }

  const pageSlug = portfolio?.slug ?? user.username;
  const canvasWidth = VIEWPORT_WIDTHS[viewport].width;
  const canEditTitle = Boolean(portfolio);

  const visibleMiddleOrder = templateData.sectionOrder.filter(
    (id) =>
      id !== "navbar" &&
      id !== "footer" &&
      !templateData.hiddenSections.includes(id)
  );

  const wrapSection = (meta: TemplateSectionMeta, node: React.ReactNode) => {
    if (editorMode === "preview") {
      return (
        <div key={meta.id} data-section-id={meta.id}>
          {node}
        </div>
      );
    }

    const isSelected = selectedSectionId === meta.id;
    const isHovered = hoveredSectionId === meta.id;
    const isPinned = meta.id === "navbar" || meta.id === "footer";
    const middleIdx = visibleMiddleOrder.indexOf(meta.id);
    const canMoveUp = !isPinned && middleIdx > 0;
    const canMoveDown =
      !isPinned && middleIdx !== -1 && middleIdx < visibleMiddleOrder.length - 1;

    return (
      <div
        key={meta.id}
        data-section-id={meta.id}
        onClick={(e) => {
          e.stopPropagation();
          setSelectedSectionId(meta.id);
        }}
        onMouseEnter={() => setHoveredSectionId(meta.id)}
        onMouseLeave={() =>
          setHoveredSectionId((prev) => (prev === meta.id ? null : prev))
        }
        className={`relative -mx-2 my-0.5 rounded-[10px] px-2 transition-shadow duration-150 ${
          isSelected
            ? "ring-[1.5px] ring-[var(--ed-selection)]"
            : isHovered
              ? "cursor-pointer ring-1 ring-[var(--ed-selection)]/45"
              : "cursor-pointer"
        }`}
      >
        {/* Unobtrusive Section Pill (only on hover or selection — zero idle noise) */}
        {(isSelected || isHovered) && (
          <div className="pointer-events-none absolute -top-2.5 left-2.5 z-20 inline-flex items-center gap-1 rounded-[5px] bg-[var(--ed-selection)] px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-tight text-white shadow-xs">
            <span>{meta.label}</span>
          </div>
        )}

        {/* Compact Top-Right Section Micro-Toolbar on Selection */}
        {isSelected && (
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute -top-3.5 right-2.5 z-20 flex items-center gap-0.5 rounded-[7px] border border-[var(--ed-bubble-border)] bg-[var(--ed-bubble-bg)] p-0.5 text-neutral-200 shadow-lg"
          >
            {!isPinned && (
              <>
                <button
                  type="button"
                  disabled={!canMoveUp}
                  onClick={() => handleMoveSection(meta.id, -1)}
                  title="Move section up"
                  aria-label={`Move ${meta.label} up`}
                  className="inline-flex h-5.5 w-5.5 cursor-pointer items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowUp className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={!canMoveDown}
                  onClick={() => handleMoveSection(meta.id, 1)}
                  title="Move section down"
                  aria-label={`Move ${meta.label} down`}
                  className="inline-flex h-5.5 w-5.5 cursor-pointer items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ArrowDown className="h-3 w-3" aria-hidden="true" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => handleToggleSectionVisibility(meta.id)}
              title="Hide section"
              aria-label={`Hide ${meta.label}`}
              className="inline-flex h-5.5 w-5.5 cursor-pointer items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white"
            >
              <EyeOff className="h-3 w-3" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined" && window.innerWidth < 1024) {
                  setMobileDrawer("right");
                } else {
                  setRightOpen(true);
                }
              }}
              title="Inspect section properties"
              aria-label={`Inspect ${meta.label}`}
              className="inline-flex h-5.5 w-5.5 cursor-pointer items-center justify-center rounded text-neutral-300 hover:bg-white/12 hover:text-white"
            >
              <SlidersHorizontal className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        )}

        {node}
      </div>
    );
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--ed-canvas-bg)] text-[var(--color-text-primary)]">
      {/* 1. Single Slim 44px Figma Top Bar */}
      <EditorTopBar
        title={title}
        onChangeTitle={handleTitleChange}
        canEditTitle={canEditTitle}
        saveStatus={saveStatus}
        editorMode={editorMode}
        onChangeEditorMode={handleChangeEditorMode}
        viewport={viewport}
        onChangeViewport={setViewport}
        portfolioMode={templateData.mode}
        onTogglePortfolioMode={handleTogglePortfolioMode}
        leftOpen={leftOpen}
        onToggleLeft={handleToggleLeftPanel}
        rightOpen={rightOpen}
        onToggleRight={handleToggleRightPanel}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        copiedShare={copiedShare}
        onShare={handleShare}
      />

      {/* 2. Main 3-Pane Studio Workspace */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Left Docked Sections Rail (Desktop lg+) */}
        {editorMode !== "preview" && leftOpen && (
          <aside
            aria-label="Sections outline"
            className="hidden w-[238px] shrink-0 border-r border-[var(--ed-border)] lg:block"
          >
            <LayersPanel
              data={templateData}
              pageSlug={pageSlug}
              selectedSectionId={selectedSectionId}
              onSelectSection={(id) => handleSelectSection(id, true)}
              onReorderSections={handleReorderSections}
              onToggleSectionVisibility={handleToggleSectionVisibility}
            />
          </aside>
        )}

        {/* Center Studio Canvas */}
        <div
          ref={canvasScrollRef}
          onClick={() => setSelectedSectionId(null)}
          style={{
            backgroundImage:
              "radial-gradient(var(--ed-canvas-dot) 1px, transparent 1px)",
            backgroundSize: "20px 20px",
          }}
          className="bp-scroll relative flex-1 overflow-auto bg-[var(--ed-canvas-bg)] px-3 pt-7 pb-24 sm:px-6"
        >
          <div className="mx-auto flex flex-col items-center">
            {editorMode === "wireframe" ? (
              <WireframeView
                data={templateData}
                pageSlug={pageSlug}
                selectedSectionId={selectedSectionId}
                onSelectSection={(id) => handleSelectSection(id, false)}
                onEditInContentMode={handleEditInContentMode}
                onReorderSections={handleReorderSections}
                onToggleSectionVisibility={handleToggleSectionVisibility}
              />
            ) : (
              <>
                {editorMode !== "preview" && (
                  <div
                    style={{
                      width: `${Math.round((canvasWidth * zoom) / 100)}px`,
                    }}
                    className="mb-2 flex max-w-full items-center justify-between px-1 font-mono text-[11px] text-[var(--color-text-muted)]"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-[var(--ed-selection)]" />
                      <span>bragpage.dev/{pageSlug}</span>
                    </span>
                    <span>
                      {canvasWidth}px · {zoom}%
                    </span>
                  </div>
                )}

                <div
                  style={{
                    width: `${canvasWidth}px`,
                    transform:
                      zoom !== 100 ? `scale(${zoom / 100})` : undefined,
                    transformOrigin: "top center",
                  }}
                  className={`max-w-full overflow-hidden border shadow-[0_24px_64px_-20px_rgba(0,0,0,0.35)] transition-[width,border-radius] duration-200 ${
                    viewport === "mobile" ? "rounded-[28px]" : "rounded-[14px]"
                  } ${
                    selectedSectionId === null && editorMode === "content"
                      ? "border-[var(--ed-selection)] ring-2 ring-[var(--ed-selection)]/25"
                      : "border-[var(--ed-border-strong)]"
                  }`}
                >
                  <VinitDeveloperTemplate
                    data={templateData}
                    editable={editorMode === "content"}
                    onChangeData={(updater) => handleDataChange(updater)}
                    onToggleMode={handleTogglePortfolioMode}
                    renderAboutBio={(bioHtml, style) => (
                      <AboutRichTextEditor
                        html={bioHtml}
                        style={style}
                        onChange={handleAboutBioChange}
                        onFocusSection={() => setSelectedSectionId("about")}
                      />
                    )}
                    wrapSection={wrapSection}
                  />
                </div>
              </>
            )}
          </div>

          {/* Minimal Floating Bottom Zoom Pill (only in Content / Preview) */}
          {editorMode !== "wireframe" && (
            <div
              onClick={(e) => e.stopPropagation()}
              role="toolbar"
              aria-label="Canvas zoom"
              className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5 rounded-[10px] border border-[var(--ed-border-strong)] bg-[var(--ed-bar-bg)]/95 px-1.5 py-1 text-[var(--color-text-secondary)] shadow-[0_12px_30px_-8px_rgba(0,0,0,0.28)] backdrop-blur-md"
            >
              <button
                type="button"
                onClick={() => handleStepZoom(-1)}
                disabled={zoom <= ZOOM_STEPS[0]}
                aria-label="Zoom out"
                title="Zoom out"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:opacity-35"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="min-w-[40px] text-center font-mono text-[11px] font-medium text-[var(--color-text-heading)] tabular-nums">
                {zoom}%
              </span>
              <button
                type="button"
                onClick={() => handleStepZoom(1)}
                disabled={zoom >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                aria-label="Zoom in"
                title="Zoom in"
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:opacity-35"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {zoom !== 100 && (
                <button
                  type="button"
                  onClick={() => setZoom(100)}
                  aria-label="Reset zoom to 100%"
                  title="Reset zoom to 100%"
                  className="ml-0.5 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                </button>
              )}

              <span
                role="separator"
                aria-orientation="vertical"
                className="mx-1 hidden h-3.5 w-px bg-[var(--ed-border)] lg:inline-block"
              />
              <span className="hidden pr-1.5 text-[10.5px] text-[var(--color-text-muted)] lg:inline">
                <kbd className="rounded border border-[var(--ed-border)] bg-[var(--ed-surface)] px-1 py-0.5 font-mono text-[9.5px]">
                  Ctrl+\
                </kbd>{" "}
                focus
              </span>
            </div>
          )}
        </div>

        {/* Right Docked Contextual Inspector (Desktop lg+) */}
        {editorMode !== "preview" && rightOpen && (
          <aside
            aria-label="Section inspector"
            className="hidden w-[300px] shrink-0 border-l border-[var(--ed-border)] lg:block"
          >
            <InspectorPanel
              data={templateData}
              title={title}
              canEditTitle={canEditTitle}
              pageSlug={pageSlug}
              selectedSectionId={selectedSectionId}
              onChangeTitle={handleTitleChange}
              onChangeData={(updater) => handleDataChange(updater)}
              onToggleSectionVisibility={handleToggleSectionVisibility}
            />
          </aside>
        )}

        {/* Responsive Slide-Over Drawers (< lg) */}
        {mobileDrawer && editorMode !== "preview" && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
              onClick={() => setMobileDrawer(null)}
              aria-hidden="true"
            />
            {mobileDrawer === "left" ? (
              <aside className="relative z-10 h-full w-[264px] max-w-[84vw] border-r border-[var(--ed-border)] shadow-2xl">
                <LayersPanel
                  data={templateData}
                  pageSlug={pageSlug}
                  selectedSectionId={selectedSectionId}
                  onSelectSection={(id) => handleSelectSection(id, true)}
                  onReorderSections={handleReorderSections}
                  onToggleSectionVisibility={handleToggleSectionVisibility}
                  onCloseMobile={() => setMobileDrawer(null)}
                />
              </aside>
            ) : (
              <aside className="relative z-10 ml-auto h-full w-[308px] max-w-[88vw] border-l border-[var(--ed-border)] shadow-2xl">
                <InspectorPanel
                  data={templateData}
                  title={title}
                  canEditTitle={canEditTitle}
                  pageSlug={pageSlug}
                  selectedSectionId={selectedSectionId}
                  onChangeTitle={handleTitleChange}
                  onChangeData={(updater) => handleDataChange(updater)}
                  onToggleSectionVisibility={handleToggleSectionVisibility}
                  onCloseMobile={() => setMobileDrawer(null)}
                />
              </aside>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
