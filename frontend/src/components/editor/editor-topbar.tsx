"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Cloud,
  CloudOff,
  Eye,
  LayoutGrid,
  Loader2,
  Monitor,
  Moon,
  PanelLeft,
  PanelRight,
  PencilLine,
  Redo2,
  Share2,
  Smartphone,
  Sun,
  Tablet,
  Undo2,
} from "lucide-react";
import { ThemeToggle } from "@/components/landing/theme-toggle";

export type EditorMode = "wireframe" | "content" | "preview";
export type ViewportMode = "desktop" | "tablet" | "mobile";
export type SaveStatus = "idle" | "saving" | "saved" | "error" | "preview";

interface EditorTopBarProps {
  title: string;
  onChangeTitle: (next: string) => void;
  canEditTitle: boolean;
  saveStatus: SaveStatus;
  editorMode: EditorMode;
  onChangeEditorMode: (mode: EditorMode) => void;
  viewport: ViewportMode;
  onChangeViewport: (viewport: ViewportMode) => void;
  portfolioMode: "dark" | "light";
  onTogglePortfolioMode: () => void;
  leftOpen: boolean;
  onToggleLeft: () => void;
  rightOpen: boolean;
  onToggleRight: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  copiedShare: boolean;
  onShare: () => void;
}

const MODE_OPTIONS: Array<{
  id: EditorMode;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  shortcut: string;
}> = [
  { id: "wireframe", label: "Wireframe", icon: LayoutGrid, shortcut: "1" },
  { id: "content", label: "Content", icon: PencilLine, shortcut: "2" },
  { id: "preview", label: "Preview", icon: Eye, shortcut: "3" },
];

const VIEWPORT_OPTIONS: Array<{
  id: ViewportMode;
  label: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}> = [
  { id: "desktop", label: "Desktop · 920px", icon: Monitor },
  { id: "tablet", label: "Tablet · 720px", icon: Tablet },
  { id: "mobile", label: "Mobile · 390px", icon: Smartphone },
];

export function EditorTopBar({
  title,
  onChangeTitle,
  canEditTitle,
  saveStatus,
  editorMode,
  onChangeEditorMode,
  viewport,
  onChangeViewport,
  portfolioMode,
  onTogglePortfolioMode,
  leftOpen,
  onToggleLeft,
  rightOpen,
  onToggleRight,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  copiedShare,
  onShare,
}: EditorTopBarProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);

  const commitTitle = () => {
    setEditingTitle(false);
    const cleaned = draftTitle.trim();
    if (!cleaned) {
      setDraftTitle(title);
      return;
    }
    if (cleaned !== title) {
      onChangeTitle(cleaned);
    }
  };

  return (
    <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[var(--ed-border)] bg-[var(--ed-bar-bg)] px-2.5 text-[var(--color-text-primary)] select-none">
      {/* Left: Back, Layers Toggle, Editable Title, Save Status, Undo/Redo */}
      <div className="flex min-w-0 items-center gap-1.5">
        <Link
          href="/dashboard"
          aria-label="Back to dashboard"
          title="Back to dashboard"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>

        {editorMode !== "preview" && (
          <button
            type="button"
            onClick={onToggleLeft}
            aria-label={leftOpen ? "Hide sections panel" : "Show sections panel"}
            aria-pressed={leftOpen}
            title="Toggle sections panel (Ctrl+\)"
            className={`inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors ${
              leftOpen
                ? "bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]"
                : "text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
            }`}
          >
            <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        <span
          role="separator"
          aria-orientation="vertical"
          className="mx-0.5 hidden h-4 w-px bg-[var(--ed-border)] sm:inline-block"
        />

        {/* Inline Editable Portfolio Title */}
        <div className="flex min-w-0 items-center gap-1.5">
          {editingTitle && canEditTitle ? (
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitTitle();
                } else if (e.key === "Escape") {
                  setDraftTitle(title);
                  setEditingTitle(false);
                }
              }}
              maxLength={120}
              autoFocus
              aria-label="Portfolio title"
              className="h-7 w-36 rounded-md border border-[var(--ed-selection)] bg-[var(--ed-input-bg)] px-2 text-[12.5px] font-semibold text-[var(--color-text-heading)] outline-none sm:w-44"
            />
          ) : (
            <button
              type="button"
              disabled={!canEditTitle}
              onClick={() => {
                if (!canEditTitle) return;
                setDraftTitle(title);
                setEditingTitle(true);
              }}
              title={canEditTitle ? "Click to rename portfolio" : title}
              className={`max-w-[140px] truncate rounded-md px-1.5 py-1 text-left text-[12.5px] font-semibold text-[var(--color-text-heading)] transition-colors sm:max-w-[190px] ${
                canEditTitle
                  ? "cursor-pointer hover:bg-[var(--color-hover-ghost)]"
                  : "cursor-default"
              }`}
            >
              {title}
            </button>
          )}

          {/* Save Status Indicator */}
          <span
            role="status"
            aria-live="polite"
            className="hidden items-center gap-1 rounded-full border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--color-text-muted)] md:inline-flex"
          >
            {saveStatus === "saving" ? (
              <>
                <Loader2
                  className="h-2.5 w-2.5 animate-spin text-[var(--ed-selection)]"
                  aria-hidden="true"
                />
                <span>Saving</span>
              </>
            ) : saveStatus === "saved" ? (
              <>
                <Cloud
                  className="h-2.5 w-2.5 text-[var(--color-success-text)]"
                  aria-hidden="true"
                />
                <span>Saved</span>
              </>
            ) : saveStatus === "error" ? (
              <>
                <CloudOff
                  className="h-2.5 w-2.5 text-[var(--color-error-text)]"
                  aria-hidden="true"
                />
                <span className="text-[var(--color-error-text)]">Error</span>
              </>
            ) : (
              <span>Preview</span>
            )}
          </span>
        </div>

        {/* Undo / Redo */}
        {editorMode !== "preview" && (
          <div
            role="group"
            aria-label="History"
            className="ml-1 hidden items-center gap-0.5 xl:flex"
          >
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label="Undo (Ctrl+Z)"
              title="Undo (Ctrl+Z)"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label="Redo (Ctrl+Shift+Z)"
              title="Redo (Ctrl+Shift+Z)"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Center: Wireframe | Content | Preview Segmented Pill + Viewport Switcher */}
      <div className="flex shrink-0 items-center gap-2">
        <div
          role="tablist"
          aria-label="Editor mode"
          className="inline-flex items-center gap-0.5 rounded-[9px] border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)] p-0.5"
        >
          {MODE_OPTIONS.map(({ id, label, icon: Icon, shortcut }) => {
            const active = editorMode === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                title={`${label} mode (${shortcut})`}
                onClick={() => onChangeEditorMode(id)}
                className={`inline-flex h-6.5 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[11.5px] font-medium transition-all ${
                  active
                    ? "bg-[var(--ed-surface)] text-[var(--color-text-heading)] shadow-[0_1px_2px_rgba(0,0,0,0.1)] ring-1 ring-[var(--ed-border)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-heading)]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}
        </div>

        {editorMode !== "wireframe" && (
          <div
            role="group"
            aria-label="Viewport size"
            className="hidden items-center gap-0.5 rounded-[9px] border border-[var(--ed-border)] bg-[var(--ed-canvas-bg)] p-0.5 md:inline-flex"
          >
            {VIEWPORT_OPTIONS.map(({ id, label, icon: Icon }) => {
              const active = viewport === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeViewport(id)}
                  aria-label={label}
                  aria-pressed={active}
                  title={label}
                  className={`inline-flex h-6.5 w-7 cursor-pointer items-center justify-center rounded-[7px] transition-colors ${
                    active
                      ? "bg-[var(--ed-surface)] text-[var(--color-text-heading)] shadow-[0_1px_2px_rgba(0,0,0,0.1)] ring-1 ring-[var(--ed-border)]"
                      : "text-[var(--color-text-muted)] hover:text-[var(--color-text-heading)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Site Theme, Workspace Theme, Inspector Toggle, Publish, Share */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onTogglePortfolioMode}
          title={`Portfolio artboard theme: ${portfolioMode} (click to switch)`}
          aria-label={`Switch portfolio theme to ${portfolioMode === "dark" ? "light" : "dark"}`}
          className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2 text-[11.5px] font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--ed-border-strong)] hover:text-[var(--color-text-heading)]"
        >
          {portfolioMode === "dark" ? (
            <Moon className="h-3 w-3 text-[var(--ed-selection)]" aria-hidden="true" />
          ) : (
            <Sun className="h-3 w-3 text-[var(--color-brand-amber)]" aria-hidden="true" />
          )}
          <span className="hidden capitalize lg:inline">
            Site: {portfolioMode}
          </span>
        </button>

        <div className="hidden sm:block">
          <ThemeToggle className="!h-7 !w-7 !rounded-md !border !border-[var(--ed-border)] !bg-[var(--ed-surface)]" />
        </div>

        {editorMode !== "preview" && (
          <button
            type="button"
            onClick={onToggleRight}
            aria-label={rightOpen ? "Hide inspector panel" : "Show inspector panel"}
            aria-pressed={rightOpen}
            title="Toggle inspector panel (Ctrl+\)"
            className={`inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors ${
              rightOpen
                ? "bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]"
                : "text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
            }`}
          >
            <PanelRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          disabled
          title="Publishing to your live URL is coming in the next milestone"
          className="hidden h-7 cursor-not-allowed items-center rounded-md border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 text-[12px] font-medium text-[var(--color-text-muted)] opacity-65 sm:inline-flex"
        >
          Publish
        </button>

        <button
          type="button"
          onClick={onShare}
          className="bp-btn-primary !h-7 !rounded-[7px] !px-2.5 !text-[12px] !font-semibold"
        >
          {copiedShare ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-3 w-3" aria-hidden="true" />
              <span>Share</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
