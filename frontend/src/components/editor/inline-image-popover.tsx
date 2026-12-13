"use client";

import React, { useId, useRef, useState } from "react";
import {
  Check,
  ImagePlus,
  Link2,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type { EditableImageTarget } from "@/components/portfolio/vinit/editor-bridge";
import { ApiError } from "@/lib/api";
import { IMAGE_INPUT_ACCEPT, uploadImage } from "@/lib/uploads";
import type { VinitTemplateData } from "@/templates/vinit-developer";
import { CanvasPopover } from "./canvas-popover";

const PROJECT_GRADIENTS: Array<{ label: string; from: string; to: string }> = [
  { label: "Indigo", from: "#1d1d3b", to: "#312e81" },
  { label: "Emerald", from: "#0d2820", to: "#065f46" },
  { label: "Amber", from: "#2d1d0b", to: "#92400e" },
  { label: "Rose", from: "#2d111e", to: "#9f1239" },
  { label: "Slate", from: "#18181b", to: "#3f3f46" },
  { label: "Sky", from: "#0c233a", to: "#075985" },
];

function validateImageUrl(raw: string): { value: string; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { value: "", error: "Enter an image URL starting with https://." };
  }
  const normalized = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+\/.+/.test(trimmed)
      ? `https://${trimmed}`
      : trimmed;

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return { value: trimmed, error: "Use an http:// or https:// image link." };
    }
    return { value: parsed.toString(), error: null };
  } catch {
    return { value: trimmed, error: "Enter a valid image link." };
  }
}

export function InlineImagePopover({
  target,
  anchorEl,
  isPreviewOnly = false,
  onClose,
  onMutate,
}: {
  target: EditableImageTarget;
  anchorEl: HTMLElement | null;
  isPreviewOnly?: boolean;
  onClose: () => void;
  onMutate: (
    updater: (prev: VinitTemplateData) => VinitTemplateData
  ) => void;
}) {
  const [tab, setTab] = useState<"upload" | "link">(
    isPreviewOnly ? "link" : "upload"
  );
  const [urlDraft, setUrlDraft] = useState(target.url ?? "");
  const [initialsDraft, setInitialsDraft] = useState(
    target.kind === "hero-avatar" ? target.initials : ""
  );
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const urlInputId = useId();
  const initialsInputId = useId();
  const errorId = useId();

  const applyUrl = (nextUrl: string | undefined) => {
    if (target.kind === "hero-avatar") {
      onMutate((prev) => ({
        ...prev,
        hero: {
          ...prev.hero,
          avatarUrl: nextUrl,
        },
      }));
    } else {
      onMutate((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === target.projectId ? { ...p, imageSrc: nextUrl } : p
        ),
      }));
    }
  };

  const handleFileSelected = async (file: File | undefined | null) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    setStatusMessage("Uploading image...");

    try {
      const scope = target.kind === "hero-avatar" ? "avatar" : "project";
      const uploaded = await uploadImage(file, scope);
      applyUrl(uploaded.url);
      setStatusMessage("Image uploaded");
      onClose();
    } catch (err) {
      setStatusMessage("");
      if (err instanceof ApiError && err.status === 401) {
        setError("Sign in to upload files from your computer, or switch to Image link.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to upload image. Check your connection and try again.");
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = validateImageUrl(urlDraft);
    if (res.error) {
      setError(res.error);
      return;
    }
    applyUrl(res.value);
    onClose();
  };

  const handleInitialsChange = (raw: string) => {
    const clean = raw.slice(0, 3).toUpperCase();
    setInitialsDraft(clean);
    onMutate((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        avatarInitials: clean,
      },
    }));
  };

  const handleGradientSelect = (from: string, to: string) => {
    if (target.kind !== "project-cover") return;
    onMutate((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === target.projectId
          ? { ...p, imageSrc: undefined, accentFrom: from, accentTo: to }
          : p
      ),
    }));
  };

  const title =
    target.kind === "hero-avatar"
      ? "Profile image"
      : `Cover · ${target.title || "Project"}`;

  return (
    <CanvasPopover
      anchorEl={anchorEl}
      ariaLabel={title}
      width={324}
      onClose={onClose}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]">
              <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <p className="truncate text-[12.5px] font-semibold text-[var(--color-text-heading)]">
              {title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image picker"
            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--ed-hover)] hover:text-[var(--color-text-primary)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Upload | Image link segmented switcher */}
        <div
          role="tablist"
          aria-label="Image source"
          className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-panel-bg)] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "upload"}
            onClick={() => {
              setTab("upload");
              setError(null);
            }}
            className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] text-[11.5px] font-medium transition-colors ${
              tab === "upload"
                ? "bg-[var(--ed-surface)] text-[var(--color-text-heading)] shadow-xs"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            }`}
          >
            <Upload className="h-3 w-3" aria-hidden="true" />
            <span>Upload</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "link"}
            onClick={() => {
              setTab("link");
              setError(null);
            }}
            className={`inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] text-[11.5px] font-medium transition-colors ${
              tab === "link"
                ? "bg-[var(--ed-surface)] text-[var(--color-text-heading)] shadow-xs"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            }`}
          >
            <Link2 className="h-3 w-3" aria-hidden="true" />
            <span>Image link</span>
          </button>
        </div>

        {/* Stable live status region */}
        <div role="status" aria-live="polite" className="sr-only">
          {statusMessage}
        </div>

        {tab === "upload" ? (
          <div className="space-y-2">
            <input
              ref={fileInputRef}
              type="file"
              accept={IMAGE_INPUT_ACCEPT}
              className="sr-only"
              onChange={(e) => void handleFileSelected(e.target.files?.[0])}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                void handleFileSelected(e.dataTransfer.files?.[0]);
              }}
              className={`flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[9px] border border-dashed px-3 py-5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ed-selection)] disabled:cursor-not-allowed disabled:opacity-65 ${
                dragActive
                  ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)]"
                  : "border-[var(--ed-border-strong)] bg-[var(--ed-panel-bg)] hover:border-[var(--ed-selection)]/60"
              }`}
            >
              {uploading ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin text-[var(--ed-selection)]"
                    aria-hidden="true"
                  />
                  <span className="text-[12px] font-medium text-[var(--color-text-heading)]">
                    Uploading image...
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--ed-surface)] text-[var(--color-text-secondary)] shadow-xs">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-[12px] font-medium text-[var(--color-text-heading)]">
                    Choose an image or drop it here
                  </span>
                  <span className="text-[10.5px] text-[var(--color-text-muted)]">
                    PNG, JPG, WebP, GIF, or AVIF · Max 5 MB
                  </span>
                </>
              )}
            </button>
          </div>
        ) : (
          <form onSubmit={handleLinkSubmit} className="space-y-2">
            <div className="space-y-1">
              <label
                htmlFor={urlInputId}
                className="block text-[11px] font-medium text-[var(--color-text-secondary)]"
              >
                Image URL
              </label>
              <input
                id={urlInputId}
                type="text"
                value={urlDraft}
                onChange={(e) => {
                  setUrlDraft(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="https://images.unsplash.com/..."
                aria-invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
                className="ed-field h-8 px-2.5 font-mono text-[12px]"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-[var(--color-cta-solid)] px-3 text-[11.5px] font-medium text-white transition-colors hover:brightness-110"
              >
                <Check className="h-3 w-3" aria-hidden="true" />
                <span>Apply link</span>
              </button>
            </div>
          </form>
        )}

        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-[11px] font-medium text-rose-500"
          >
            {error}
          </p>
        )}

        {/* Target-specific secondary controls */}
        <div className="space-y-2 border-t border-[var(--ed-border)] pt-2.5">
          {target.kind === "hero-avatar" ? (
            <div className="flex items-end justify-between gap-2">
              <div className="w-28 space-y-1">
                <label
                  htmlFor={initialsInputId}
                  className="block text-[10.5px] font-medium text-[var(--color-text-muted)]"
                >
                  Fallback initials
                </label>
                <input
                  id={initialsInputId}
                  type="text"
                  maxLength={3}
                  value={initialsDraft}
                  onChange={(e) => handleInitialsChange(e.target.value)}
                  placeholder="VP"
                  className="ed-field h-7 px-2 font-mono text-[12px] uppercase"
                />
              </div>

              {target.url && (
                <button
                  type="button"
                  onClick={() => {
                    applyUrl(undefined);
                    onClose();
                  }}
                  className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Remove photo</span>
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-medium text-[var(--color-text-muted)]">
                  Gradient fallback
                </span>
                {target.url && (
                  <button
                    type="button"
                    onClick={() => {
                      applyUrl(undefined);
                      onClose();
                    }}
                    className="ed-press inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[11px] font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Remove image</span>
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {PROJECT_GRADIENTS.map((g) => {
                  const active =
                    !target.url &&
                    target.accentFrom === g.from &&
                    target.accentTo === g.to;
                  return (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => handleGradientSelect(g.from, g.to)}
                      aria-label={`Use ${g.label} gradient cover`}
                      title={g.label}
                      style={{
                        background: `linear-gradient(135deg, ${g.from} 0%, ${g.to} 100%)`,
                      }}
                      className={`h-6 flex-1 cursor-pointer rounded-md border transition-transform active:scale-[0.96] ${
                        active
                          ? "border-[var(--ed-selection)] ring-2 ring-[var(--ed-selection)]/40"
                          : "border-[var(--ed-border)]"
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </CanvasPopover>
  );
}
