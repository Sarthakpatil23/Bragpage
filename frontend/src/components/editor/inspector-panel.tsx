"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Cpu,
  ExternalLink,
  FolderGit2,
  Link2,
  Loader2,
  Mail,
  PanelBottom,
  PanelTop,
  Plus,
  RefreshCw,
  RotateCcw,
  Star,
  Trash2,
  Unlink,
  Upload,
  User,
  X,
} from "lucide-react";
import { VINIT_SECTIONS_META } from "@/components/portfolio/vinit/vinit-template";
import { DropdownSelect } from "@/components/ui/dropdown";
import {
  SOCIAL_PLATFORMS,
  SocialPlatformIcon,
} from "@/components/portfolio/vinit/brand-icons";
import type { ActivityConnectRequest } from "@/components/portfolio/vinit/editor-bridge";
import {
  TechStackIcon,
  findTechIcon,
  searchTechCatalog,
} from "@/components/portfolio/vinit/tech-icons";
import { ApiError } from "@/lib/api";
import { IMAGE_INPUT_ACCEPT, UploadScope, uploadImage } from "@/lib/uploads";
import {
  DEFAULT_SECTION_ORDER,
  VinitAchievement,
  VinitBlog,
  VinitProject,
  VinitSectionId,
  VinitSocialLink,
  VinitTemplateData,
} from "@/templates/vinit-developer";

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

const PROJECT_GRADIENTS: Array<{ label: string; from: string; to: string }> = [
  { label: "Indigo", from: "#1d1d3b", to: "#312e81" },
  { label: "Emerald", from: "#0d2820", to: "#065f46" },
  { label: "Amber", from: "#2d1d0b", to: "#92400e" },
  { label: "Rose", from: "#2d111e", to: "#9f1239" },
  { label: "Slate", from: "#18181b", to: "#3f3f46" },
  { label: "Sky", from: "#0c233a", to: "#075985" },
];

function summarizeUrl(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "No link set";
  if (clean.startsWith("#")) return clean;
  if (clean.startsWith("mailto:")) return clean.slice(7);
  try {
    const u = new URL(clean);
    const host = u.hostname.replace(/^www\./, "");
    const path = u.pathname === "/" ? "" : u.pathname.replace(/\/$/, "");
    return `${host}${path}`;
  } catch {
    return clean;
  }
}

/* ---------- Flush Linear / Framer Building Blocks ---------- */

function InspectorGroup({
  title,
  action,
  children,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3 px-4 py-4">
      {(title || action) && (
        <div className="flex items-center justify-between gap-2">
          {title && (
            <h3 className="text-[12px] font-semibold tracking-[-0.01em] text-[var(--color-text-heading)]">
              {title}
            </h3>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

function PropRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[80px_minmax(0,1fr)] items-center gap-3">
      <label className="truncate text-[12px] text-[var(--color-text-muted)]">
        {label}
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function PropStack({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[12px] text-[var(--color-text-muted)]">
          {label}
        </label>
        {hint && (
          <span className="text-[11px] text-[var(--color-text-muted)] opacity-65">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function DetailHeader({
  backLabel,
  onBack,
  actions,
}: {
  backLabel: string;
  onBack: () => void;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-[var(--ed-border)] px-3 py-2">
      <button
        type="button"
        onClick={onBack}
        className="ed-press inline-flex h-7 min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-[12px] font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
      >
        <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{backLabel}</span>
      </button>
      {actions && <div className="flex shrink-0 items-center gap-0.5">{actions}</div>}
    </div>
  );
}

function InlineUploadPill({
  scope,
  label = "Upload",
  onUploaded,
}: {
  scope: UploadScope;
  label?: string;
  onUploaded: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const res = await uploadImage(file, scope);
      onUploaded(res.url);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Sign in to upload, or use Link.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Upload failed. Try again.");
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="inline-flex flex-col">
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_INPUT_ACCEPT}
        className="sr-only"
        onChange={(e) => void handleChange(e.target.files?.[0])}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="ed-press inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2.5 text-[11.5px] font-medium text-[var(--color-text-heading)] hover:border-[var(--ed-border-strong)] disabled:opacity-60"
      >
        {uploading ? (
          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
        ) : (
          <Upload className="h-3 w-3" aria-hidden="true" />
        )}
        <span>{uploading ? "Uploading…" : label}</span>
      </button>
      {error && (
        <p role="alert" className="mt-1 text-[10.5px] font-medium text-rose-500">
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------- Clean Tech Chips Editor (with 81 official logos) ---------- */

function TechChipsEditor({
  chips,
  onChange,
  placeholder = "Search or add tech…",
}: {
  chips: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);

  const suggestions =
    focused || draft.trim().length > 0
      ? searchTechCatalog(draft, chips, 6)
      : [];

  const addChip = (override?: string) => {
    const cleaned = (override ?? draft).trim();
    if (!cleaned) return;
    if (!chips.includes(cleaned)) {
      onChange([...chips, cleaned]);
    }
    setDraft("");
  };

  return (
    <div className="space-y-2.5">
      <div className="flex gap-1.5">
        <input
          type="text"
          value={draft}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 120)}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addChip();
            }
          }}
          placeholder={placeholder}
          className="ed-prop-input h-8 flex-1 px-2.5"
        />
        <button
          type="button"
          onClick={() => addChip()}
          aria-label="Add technology"
          className="ed-press inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[7px] bg-[var(--ed-selection)] text-white hover:brightness-110"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-0.5">
          {suggestions.map((tech) => (
            <button
              key={tech.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => addChip(tech.name)}
              className="ed-press inline-flex cursor-pointer items-center gap-1.5 rounded-[6px] border border-[var(--ed-border)] bg-[var(--ed-surface)] px-2 py-1 text-[11px] font-medium text-[var(--color-text-heading)] hover:border-[var(--ed-selection)]/60 hover:bg-[var(--ed-selection-tint)]"
            >
              <TechStackIcon name={tech.name} className="h-3 w-3" />
              <span>{tech.name}</span>
            </button>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip) => {
          const hasIcon = Boolean(findTechIcon(chip));
          return (
            <span
              key={chip}
              className="inline-flex items-center gap-1.5 rounded-[7px] bg-[var(--ed-surface)] py-1 pr-1.5 pl-2 text-[11.5px] font-medium text-[var(--color-text-heading)] ring-1 ring-[var(--ed-border)]"
            >
              {hasIcon ? (
                <TechStackIcon name={chip} className="h-3.5 w-3.5" />
              ) : (
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--ed-selection)]/70" />
              )}
              <span>{chip}</span>
              <button
                type="button"
                onClick={() => onChange(chips.filter((c) => c !== chip))}
                aria-label={`Remove ${chip}`}
                className="inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
              >
                <X className="h-2.5 w-2.5" aria-hidden="true" />
              </button>
            </span>
          );
        })}
        {chips.length === 0 && (
          <p className="w-full py-2 text-center text-[11.5px] text-[var(--color-text-muted)]">
            No items yet. Type above to add.
          </p>
        )}
      </div>
    </div>
  );
}

/* ---------- Clean Scannable Social List with Inline Focus Edit ---------- */

function CleanSocialList({
  socials,
  onChange,
}: {
  socials: VinitSocialLink[];
  onChange: (next: VinitSocialLink[]) => void;
}) {
  const [editingIdx, setEditingIdx] = useState<number | null>(null);

  const addSocial = () => {
    const nextIdx = socials.length;
    onChange([
      ...socials,
      { platform: "github", label: "GitHub", href: "" },
    ]);
    setEditingIdx(nextIdx);
  };

  const updateSocial = (idx: number, patch: Partial<VinitSocialLink>) => {
    onChange(socials.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const removeSocial = (idx: number) => {
    onChange(socials.filter((_, i) => i !== idx));
    setEditingIdx((curr) => (curr === idx ? null : curr !== null && curr > idx ? curr - 1 : curr));
  };

  return (
    <InspectorGroup
      title={`Social links (${socials.length})`}
      action={
        <button
          type="button"
          onClick={addSocial}
          className="ed-press inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[11.5px] font-medium text-[var(--ed-selection)] hover:bg-[var(--ed-selection-tint)]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>Add</span>
        </button>
      }
    >
      <div className="-mx-1.5 space-y-0.5">
        {socials.map((item, idx) => {
          const isEditing = editingIdx === idx;
          return (
            <div key={`${item.platform}-${idx}`}>
              <div className="ed-list-row flex items-center gap-2 px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => setEditingIdx(isEditing ? null : idx)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--ed-surface)] text-[var(--color-text-secondary)] ring-1 ring-[var(--ed-border)]">
                    <SocialPlatformIcon platform={item.platform} className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium leading-tight text-[var(--color-text-heading)]">
                      {item.label}
                    </p>
                    <p className="truncate font-mono text-[10.5px] text-[var(--color-text-muted)]">
                      {summarizeUrl(item.href)}
                    </p>
                  </div>
                  <ChevronRight
                    className={`h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-transform duration-150 ${
                      isEditing ? "rotate-90" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {isEditing && (
                <div className="mx-1.5 mt-1 mb-2 space-y-2 rounded-[9px] bg-[var(--ed-surface)] p-2.5 ring-1 ring-[var(--ed-border)]">
                  <div className="flex items-center gap-1.5">
                    <DropdownSelect<VinitSocialLink["platform"]>
                      ariaLabel="Social platform"
                      variant="field"
                      value={item.platform}
                      onChange={(platform) => {
                        const match = SOCIAL_PLATFORMS.find(
                          (p) => p.value === platform
                        );
                        updateSocial(idx, {
                          platform,
                          label: match?.label ?? platform,
                        });
                      }}
                      searchable
                      searchPlaceholder="Filter platforms…"
                      matchTriggerWidth={false}
                      minWidth={210}
                      className="h-7 flex-1"
                      options={SOCIAL_PLATFORMS.map((p) => ({
                        value: p.value,
                        label: p.label,
                        icon: (
                          <SocialPlatformIcon
                            platform={p.value}
                            className="h-3.5 w-3.5"
                          />
                        ),
                      }))}
                    />
                    <button
                      type="button"
                      onClick={() => removeSocial(idx)}
                      aria-label={`Remove ${item.label}`}
                      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <input
                    type="url"
                    value={item.href}
                    onChange={(e) => updateSocial(idx, { href: e.target.value })}
                    placeholder={
                      SOCIAL_PLATFORMS.find((p) => p.value === item.platform)
                        ?.placeholder ?? "https://…"
                    }
                    className="ed-prop-input h-7 px-2 font-mono text-[11.5px]"
                  />
                </div>
              )}
            </div>
          );
        })}

        {socials.length === 0 && (
          <p className="px-2 py-3 text-center text-[11.5px] text-[var(--color-text-muted)]">
            No social links yet.
          </p>
        )}
      </div>
    </InspectorGroup>
  );
}

/* ---------- Focused Activity Connector (Single Tab Switcher) ---------- */

function ActivityInspector({
  activity,
  onChangeData,
  onConnect,
  onDisconnect,
}: {
  activity: VinitTemplateData["activity"];
  onChangeData: (updater: (prev: VinitTemplateData) => VinitTemplateData) => void;
  onConnect?: (
    req: ActivityConnectRequest,
    refresh?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  onDisconnect?: (platform: "github" | "leetcode") => void;
}) {
  const [platform, setPlatform] = useState<"github" | "leetcode">("github");
  const [draftByPlatform, setDraftByPlatform] = useState<{
    github?: string;
    leetcode?: string;
  }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const username =
    platform === "github" ? activity.githubUsername : activity.leetcodeUsername;
  const profileUrl =
    platform === "github" ? activity.githubUrl : activity.leetcodeUrl;
  const total =
    platform === "github" ? activity.githubTotal : activity.leetcodeTotal;
  const syncedAt =
    platform === "github" ? activity.githubSyncedAt : activity.leetcodeSyncedAt;
  const isConnected = Boolean(username);
  const label = platform === "github" ? "GitHub" : "LeetCode";
  const inputValue = draftByPlatform[platform] ?? profileUrl ?? username ?? "";

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = inputValue.trim() || username || "";
    if (!target) {
      setError(`Enter a ${label} profile URL or username.`);
      return;
    }
    if (!onConnect) return;
    setError(null);
    setLoading(true);
    const res = await onConnect(
      { platform, profile: target, syncSocialLink: platform === "github" },
      true
    );
    setLoading(false);
    if (!res.ok) {
      setError(res.error || `Unable to load ${label} heatmap.`);
    }
  };

  return (
    <div className="divide-y divide-[var(--ed-border)]">
      <InspectorGroup
        title="Source"
        action={
          isConnected ? (
            <span className="font-mono text-[11px] text-[var(--color-text-secondary)]">
              @{username}
            </span>
          ) : (
            <span className="text-[11px] text-[var(--color-text-muted)]">
              Not connected
            </span>
          )
        }
      >
        <div
          role="tablist"
          aria-label="Activity platform"
          className="grid grid-cols-2 gap-1 rounded-[8px] bg-[var(--ed-input-bg)] p-0.5"
        >
          {(["github", "leetcode"] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={platform === p}
              onClick={() => {
                setPlatform(p);
                setError(null);
              }}
              className={`h-7 cursor-pointer rounded-[6px] text-[12px] font-medium capitalize transition-colors ${
                platform === p
                  ? "bg-[var(--ed-surface)] text-[var(--color-text-heading)] shadow-xs"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              {p === "github" ? "GitHub" : "LeetCode"}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => void handleSync(e)} className="space-y-2.5 pt-1">
          <PropStack label={`${label} profile`}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => {
                setDraftByPlatform((prev) => ({
                  ...prev,
                  [platform]: e.target.value,
                }));
                if (error) setError(null);
              }}
              placeholder={
                platform === "github"
                  ? "github.com/octocat"
                  : "leetcode.com/u/username"
              }
              className="ed-prop-input h-8 px-2.5 font-mono text-[12px]"
            />
          </PropStack>

          {error && (
            <p role="alert" className="text-[11px] font-medium text-rose-500">
              {error}
            </p>
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="submit"
              disabled={loading}
              className="ed-press inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] bg-[var(--ed-selection)] px-3 text-[12px] font-medium text-white hover:brightness-110 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
              )}
              <span>
                {loading
                  ? "Loading…"
                  : isConnected
                    ? "Refresh data"
                    : "Load heatmap"}
              </span>
            </button>

            {isConnected && onDisconnect && (
              <button
                type="button"
                onClick={() => {
                  onDisconnect(platform);
                  setDraftByPlatform((prev) => ({ ...prev, [platform]: "" }));
                  setError(null);
                }}
                aria-label={`Disconnect ${label}`}
                title={`Disconnect ${label}`}
                className="ed-press inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border border-[var(--ed-border)] text-rose-500 hover:bg-rose-500/10"
              >
                <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {isConnected && (
            <div className="flex items-center justify-between pt-0.5 font-mono text-[11px] text-[var(--color-text-muted)] tabular-nums">
              <span>
                {total.toLocaleString()}{" "}
                {platform === "github" ? "contributions" : "submissions"}
              </span>
              {syncedAt && (
                <span>
                  {new Intl.DateTimeFormat(undefined, {
                    month: "short",
                    day: "numeric",
                  }).format(new Date(syncedAt))}
                </span>
              )}
            </div>
          )}
        </form>
      </InspectorGroup>

      <InspectorGroup title="Display">
        <PropRow label="Period">
          <input
            type="text"
            value={activity.yearLabel}
            onChange={(e) =>
              onChangeData((prev) => ({
                ...prev,
                activity: { ...prev.activity, yearLabel: e.target.value },
              }))
            }
            placeholder="Last 12 months"
            className="ed-prop-input h-8 px-2.5 font-mono text-[12px]"
          />
        </PropRow>
      </InspectorGroup>
    </div>
  );
}

/* ---------- Main Redesigned InspectorPanel ---------- */

export interface InspectorPanelProps {
  data: VinitTemplateData;
  title: string;
  canEditTitle: boolean;
  pageSlug: string;
  selectedSectionId: VinitSectionId | null;
  onSelectSection?: (id: VinitSectionId | null) => void;
  onChangeTitle: (next: string) => void;
  onChangeData: (updater: (prev: VinitTemplateData) => VinitTemplateData) => void;
  onToggleSectionVisibility: (id: VinitSectionId) => void;
  onConnectActivity?: (
    req: ActivityConnectRequest,
    refresh?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  onDisconnectActivity?: (platform: "github" | "leetcode") => void;
  onCloseMobile?: () => void;
}

export function InspectorPanel({
  data,
  title,
  canEditTitle,
  pageSlug,
  selectedSectionId,
  onSelectSection,
  onChangeTitle,
  onChangeData,
  onToggleSectionVisibility,
  onConnectActivity,
  onDisconnectActivity,
  onCloseMobile,
}: InspectorPanelProps) {
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [sectionPickerOpen, setSectionPickerOpen] = useState(false);
  const [showAvatarUrlField, setShowAvatarUrlField] = useState(false);
  const [showProjectUrlField, setShowProjectUrlField] = useState(false);

  // Master-detail drill-down state scoped to the active section
  const [detailTarget, setDetailTarget] = useState<{
    section: VinitSectionId;
    id: string;
  } | null>(null);

  const activeTab: "section" | "page" = selectedSectionId ? "section" : "page";
  const activeDetailId =
    detailTarget && detailTarget.section === selectedSectionId
      ? detailTarget.id
      : null;

  const meta = selectedSectionId
    ? VINIT_SECTIONS_META.find((m) => m.id === selectedSectionId) ?? null
    : null;
  const HeaderIcon = selectedSectionId ? SECTION_ICONS[selectedSectionId] : User;
  const isHidden = selectedSectionId
    ? data.hiddenSections.includes(selectedSectionId)
    : false;

  const orderedSections = useMemo(
    () =>
      data.sectionOrder
        .map((id) => VINIT_SECTIONS_META.find((m) => m.id === id))
        .filter((m): m is (typeof VINIT_SECTIONS_META)[number] => Boolean(m)),
    [data.sectionOrder]
  );

  const handleCopySlug = async () => {
    try {
      await navigator.clipboard.writeText(`https://bragpage.dev/${pageSlug}`);
      setCopiedSlug(true);
      setTimeout(() => setCopiedSlug(false), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  /* ---------- Page Settings Tab ---------- */
  const renderPageTab = () => {
    const visibleCount = data.sectionOrder.filter(
      (id) => !data.hiddenSections.includes(id)
    ).length;
    const total = data.sectionOrder.length;
    const pct = Math.round((visibleCount / Math.max(1, total)) * 100);

    return (
      <div className="divide-y divide-[var(--ed-border)]">
        <InspectorGroup title="General">
          <PropRow label="Title">
            <input
              type="text"
              value={title}
              disabled={!canEditTitle}
              onChange={(e) => onChangeTitle(e.target.value)}
              placeholder="My Portfolio"
              className="ed-prop-input h-8 px-2.5 disabled:opacity-60"
            />
          </PropRow>
          <PropRow label="Address">
            <div className="flex items-center gap-1 rounded-[7px] bg-[var(--ed-input-bg)] px-2.5 py-1.5">
              <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[var(--color-text-secondary)]">
                bragpage.dev/{pageSlug}
              </span>
              <button
                type="button"
                onClick={handleCopySlug}
                aria-label="Copy public URL"
                className="inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--color-text-muted)] hover:text-[var(--color-text-heading)]"
              >
                {copiedSlug ? (
                  <Check className="h-3 w-3 text-emerald-500" aria-hidden="true" />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
              </button>
            </div>
          </PropRow>
        </InspectorGroup>

        <InspectorGroup title="Portfolio theme">
          <div className="grid grid-cols-2 gap-2.5">
            {(["dark", "light"] as const).map((mode) => {
              const active = data.mode === mode;
              const darkCard = mode === "dark";
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeData((prev) => ({ ...prev, mode }))}
                  aria-pressed={active}
                  className={`ed-press flex cursor-pointer flex-col overflow-hidden rounded-[9px] border p-1.5 text-left transition-colors ${
                    active
                      ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)]"
                      : "border-[var(--ed-border)] bg-[var(--ed-surface)] hover:border-[var(--ed-border-strong)]"
                  }`}
                >
                  <div
                    style={{
                      backgroundColor: darkCard ? "#0d0d10" : "#fcfcfb",
                    }}
                    className="mb-1.5 h-10 w-full rounded-[6px] border border-black/10 p-2 dark:border-white/10"
                  >
                    <div className="flex items-center gap-1">
                      <span
                        className={`h-2 w-2 rounded-[2px] ${
                          darkCard ? "bg-white/25" : "bg-black/20"
                        }`}
                      />
                      <span
                        className={`h-1.5 w-8 rounded-full ${
                          darkCard ? "bg-white/75" : "bg-black/75"
                        }`}
                      />
                    </div>
                    <div
                      className={`mt-1.5 h-1 w-11 rounded-full ${
                        darkCard ? "bg-white/20" : "bg-black/15"
                      }`}
                    />
                  </div>
                  <div className="flex items-center justify-between px-0.5">
                    <span className="text-[11.5px] font-medium capitalize text-[var(--color-text-heading)]">
                      {mode}
                    </span>
                    {active && (
                      <Check
                        className="h-3 w-3 text-[var(--ed-selection)]"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </InspectorGroup>

        <InspectorGroup title="Layout">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[var(--color-text-muted)]">
                Visible sections
              </span>
              <span className="font-mono text-[11.5px] font-medium text-[var(--color-text-heading)] tabular-nums">
                {visibleCount} / {total}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-input-bg)]">
              <div
                style={{ width: `${pct}%` }}
                className="h-full rounded-full bg-[var(--ed-selection)] transition-[width] duration-200"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onChangeData((prev) => ({
                ...prev,
                sectionOrder: [...DEFAULT_SECTION_ORDER],
                hiddenSections: [],
              }))
            }
            className="ed-press inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[7px] border border-[var(--ed-border)] bg-[var(--ed-surface)] text-[12px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--ed-border-strong)] hover:text-[var(--color-text-heading)]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset order &amp; visibility</span>
          </button>
        </InspectorGroup>
      </div>
    );
  };

  /* ---------- Section Tab Content ---------- */
  const renderSectionTab = () => {
    if (!selectedSectionId) return renderPageTab();

    switch (selectedSectionId) {
      case "navbar": {
        const activeNavIdx = activeDetailId !== null ? Number(activeDetailId) : null;
        const activeLink =
          activeNavIdx !== null ? data.navLinks[activeNavIdx] ?? null : null;

        if (activeLink && activeNavIdx !== null) {
          return (
            <div className="ed-drill-in">
              <DetailHeader
                backLabel="Navbar"
                onBack={() => setDetailTarget(null)}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      onChangeData((prev) => ({
                        ...prev,
                        navLinks: prev.navLinks.filter((_, i) => i !== activeNavIdx),
                      }));
                      setDetailTarget(null);
                    }}
                    aria-label={`Delete ${activeLink.label}`}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                }
              />
              <InspectorGroup title="Link details">
                <PropRow label="Label">
                  <input
                    type="text"
                    value={activeLink.label}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        navLinks: prev.navLinks.map((n, i) =>
                          i === activeNavIdx ? { ...n, label: e.target.value } : n
                        ),
                      }))
                    }
                    placeholder="Projects"
                    className="ed-prop-input h-8 px-2.5"
                  />
                </PropRow>
                <PropRow label="Target">
                  <input
                    type="text"
                    value={activeLink.href}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        navLinks: prev.navLinks.map((n, i) =>
                          i === activeNavIdx ? { ...n, href: e.target.value } : n
                        ),
                      }))
                    }
                    placeholder="#projects or https://…"
                    className="ed-prop-input h-8 px-2.5 font-mono text-[12px]"
                  />
                </PropRow>
              </InspectorGroup>
            </div>
          );
        }

        return (
          <InspectorGroup
            title={`Links (${data.navLinks.length})`}
            action={
              <button
                type="button"
                onClick={() => {
                  const nextIdx = data.navLinks.length;
                  onChangeData((prev) => ({
                    ...prev,
                    navLinks: [...prev.navLinks, { label: "New Link", href: "#contact" }],
                  }));
                  setDetailTarget({ section: "navbar", id: String(nextIdx) });
                }}
                className="ed-press inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[11.5px] font-medium text-[var(--ed-selection)] hover:bg-[var(--ed-selection-tint)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Add</span>
              </button>
            }
          >
            <div className="-mx-1.5 space-y-0.5">
              {data.navLinks.map((link, idx) => (
                <button
                  key={`${link.label}-${idx}`}
                  type="button"
                  onClick={() =>
                    setDetailTarget({ section: "navbar", id: String(idx) })
                  }
                  className="ed-list-row flex w-full cursor-pointer items-center justify-between gap-2 px-2 py-2 text-left"
                >
                  <span className="truncate text-[12.5px] font-medium text-[var(--color-text-heading)]">
                    {link.label || "Untitled"}
                  </span>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <span className="max-w-[110px] truncate font-mono text-[11px] text-[var(--color-text-muted)]">
                      {summarizeUrl(link.href)}
                    </span>
                    <ChevronRight
                      className="h-3.5 w-3.5 text-[var(--color-text-muted)]"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          </InspectorGroup>
        );
      }

      case "about":
        return (
          <div className="divide-y divide-[var(--ed-border)]">
            <InspectorGroup title="Identity">
              <PropRow label="Greeting">
                <input
                  type="text"
                  value={data.hero.greeting}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      hero: { ...prev.hero, greeting: e.target.value },
                    }))
                  }
                  placeholder="Hey, I'm"
                  className="ed-prop-input h-8 px-2.5"
                />
              </PropRow>
              <PropRow label="Name">
                <input
                  type="text"
                  value={data.hero.firstName}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      hero: {
                        ...prev.hero,
                        firstName: e.target.value,
                        fullName: e.target.value,
                      },
                    }))
                  }
                  placeholder="Your name"
                  className="ed-prop-input h-8 px-2.5"
                />
              </PropRow>
            </InspectorGroup>

            <InspectorGroup title="Avatar">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 -rotate-6 items-center justify-center overflow-hidden rounded-[13px] border border-[var(--ed-border-strong)] bg-[var(--ed-surface)]">
                  {data.hero.avatarUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={data.hero.avatarUrl}
                      alt={data.hero.fullName}
                      className="h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                    />
                  ) : (
                    <span className="font-mono text-[14px] font-semibold uppercase text-[var(--color-text-heading)]">
                      {data.hero.avatarInitials || "BP"}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <InlineUploadPill
                    scope="avatar"
                    label="Upload"
                    onUploaded={(url) =>
                      onChangeData((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, avatarUrl: url },
                      }))
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowAvatarUrlField((v) => !v)}
                    className={`ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] border px-2 text-[11.5px] font-medium transition-colors ${
                      showAvatarUrlField
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]"
                        : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
                    }`}
                  >
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                    <span>URL</span>
                  </button>
                  {data.hero.avatarUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          hero: { ...prev.hero, avatarUrl: undefined },
                        }))
                      }
                      aria-label="Remove avatar photo"
                      title="Remove photo"
                      className="ed-press inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {(showAvatarUrlField || Boolean(data.hero.avatarUrl)) && (
                <PropRow label="Image URL">
                  <input
                    type="url"
                    value={data.hero.avatarUrl ?? ""}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        hero: {
                          ...prev.hero,
                          avatarUrl: e.target.value.trim() || undefined,
                        },
                      }))
                    }
                    placeholder="https://…"
                    className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
                  />
                </PropRow>
              )}

              <PropRow label="Initials">
                <input
                  type="text"
                  maxLength={3}
                  value={data.hero.avatarInitials}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      hero: {
                        ...prev.hero,
                        avatarInitials: e.target.value.toUpperCase().slice(0, 3),
                      },
                    }))
                  }
                  placeholder="VP"
                  className="ed-prop-input h-8 w-20 px-2.5 font-mono uppercase"
                />
              </PropRow>
            </InspectorGroup>

            <CleanSocialList
              socials={data.hero.socials}
              onChange={(socials) =>
                onChangeData((prev) => ({
                  ...prev,
                  hero: { ...prev.hero, socials },
                }))
              }
            />
          </div>
        );

      case "github":
        return (
          <ActivityInspector
            activity={data.activity}
            onChangeData={onChangeData}
            onConnect={onConnectActivity}
            onDisconnect={onDisconnectActivity}
          />
        );

      case "projects": {
        const addProject = () => {
          const nextId = `proj_${Date.now()}`;
          const created: VinitProject = {
            id: nextId,
            title: "New Project",
            description: "Describe what you built and the problem it solves.",
            repoHref: "https://github.com",
            liveHref: "",
            stars: 0,
            accentFrom: "#1d1d3b",
            accentTo: "#312e81",
            stack: ["TypeScript", "React"],
          };
          onChangeData((prev) => ({
            ...prev,
            projects: [...prev.projects, created],
          }));
          setShowProjectUrlField(false);
          setDetailTarget({ section: "projects", id: nextId });
        };

        const updateProject = (id: string, patch: Partial<VinitProject>) => {
          onChangeData((prev) => ({
            ...prev,
            projects: prev.projects.map((p) =>
              p.id === id ? { ...p, ...patch } : p
            ),
          }));
        };

        const moveProject = (idx: number, delta: -1 | 1) => {
          const target = idx + delta;
          if (target < 0 || target >= data.projects.length) return;
          onChangeData((prev) => {
            const copy = [...prev.projects];
            const [item] = copy.splice(idx, 1);
            copy.splice(target, 0, item);
            return { ...prev, projects: copy };
          });
        };

        const activeProjectIdx = activeDetailId
          ? data.projects.findIndex((p) => p.id === activeDetailId)
          : -1;
        const activeProject =
          activeProjectIdx >= 0 ? data.projects[activeProjectIdx] : null;

        if (activeProject) {
          return (
            <div className="ed-drill-in divide-y divide-[var(--ed-border)]">
              <DetailHeader
                backLabel="Projects"
                onBack={() => setDetailTarget(null)}
                actions={
                  <>
                    <button
                      type="button"
                      disabled={activeProjectIdx === 0}
                      onClick={() => moveProject(activeProjectIdx, -1)}
                      aria-label="Move project up"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={activeProjectIdx === data.projects.length - 1}
                      onClick={() => moveProject(activeProjectIdx, 1)}
                      aria-label="Move project down"
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onChangeData((prev) => ({
                          ...prev,
                          projects: prev.projects.filter(
                            (p) => p.id !== activeProject.id
                          ),
                        }));
                        setDetailTarget(null);
                      }}
                      aria-label={`Delete ${activeProject.title}`}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </>
                }
              />

              <InspectorGroup title="Basics">
                <PropRow label="Title">
                  <input
                    type="text"
                    value={activeProject.title}
                    onChange={(e) =>
                      updateProject(activeProject.id, { title: e.target.value })
                    }
                    className="ed-prop-input h-8 px-2.5 font-medium"
                  />
                </PropRow>
                <PropStack label="Description">
                  <textarea
                    rows={3}
                    value={activeProject.description}
                    onChange={(e) =>
                      updateProject(activeProject.id, {
                        description: e.target.value,
                      })
                    }
                    className="ed-prop-input resize-y px-2.5 py-2 leading-relaxed"
                  />
                </PropStack>
              </InspectorGroup>

              <InspectorGroup title="Cover">
                <div
                  style={{
                    background: activeProject.imageSrc
                      ? undefined
                      : `linear-gradient(135deg, ${activeProject.accentFrom}, ${activeProject.accentTo})`,
                  }}
                  className="relative aspect-[16/9] w-full overflow-hidden rounded-[9px] border border-[var(--ed-border)]"
                >
                  {activeProject.imageSrc ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={activeProject.imageSrc}
                      alt={activeProject.title}
                      className="h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
                    />
                  ) : (
                    <div className="flex h-full items-end p-3">
                      <span className="font-mono text-[12px] font-semibold text-white/90">
                        {activeProject.title || "Preview"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <InlineUploadPill
                    scope="project"
                    label="Upload cover"
                    onUploaded={(url) =>
                      updateProject(activeProject.id, { imageSrc: url })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowProjectUrlField((v) => !v)}
                    className={`ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] border px-2 text-[11.5px] font-medium transition-colors ${
                      showProjectUrlField
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]"
                        : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
                    }`}
                  >
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                    <span>URL</span>
                  </button>
                  {activeProject.imageSrc && (
                    <button
                      type="button"
                      onClick={() =>
                        updateProject(activeProject.id, { imageSrc: undefined })
                      }
                      aria-label="Remove cover image"
                      title="Remove cover image"
                      className="ed-press inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-[7px] text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {(showProjectUrlField || Boolean(activeProject.imageSrc)) && (
                  <PropRow label="Image URL">
                    <input
                      type="url"
                      value={activeProject.imageSrc ?? ""}
                      onChange={(e) =>
                        updateProject(activeProject.id, {
                          imageSrc: e.target.value.trim() || undefined,
                        })
                      }
                      placeholder="https://…"
                      className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
                    />
                  </PropRow>
                )}

                <PropRow label="Gradient">
                  <div className="flex items-center gap-1.5">
                    {PROJECT_GRADIENTS.map((g) => {
                      const active =
                        !activeProject.imageSrc &&
                        activeProject.accentFrom === g.from &&
                        activeProject.accentTo === g.to;
                      return (
                        <button
                          key={g.label}
                          type="button"
                          title={g.label}
                          aria-label={`Use ${g.label} gradient`}
                          onClick={() =>
                            updateProject(activeProject.id, {
                              imageSrc: undefined,
                              accentFrom: g.from,
                              accentTo: g.to,
                            })
                          }
                          style={{
                            background: `linear-gradient(135deg, ${g.from}, ${g.to})`,
                          }}
                          className={`ed-press flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-white/20 ${
                            active
                              ? "ring-2 ring-[var(--ed-selection)] ring-offset-2 ring-offset-[var(--ed-panel-bg)]"
                              : ""
                          }`}
                        >
                          {active && (
                            <Check className="h-2.5 w-2.5 text-white" strokeWidth={2.5} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </PropRow>
              </InspectorGroup>

              <InspectorGroup title="Links & metadata">
                <PropRow label="Live URL">
                  <input
                    type="url"
                    value={activeProject.liveHref ?? ""}
                    onChange={(e) =>
                      updateProject(activeProject.id, {
                        liveHref: e.target.value.trim() || undefined,
                      })
                    }
                    placeholder="https://yourapp.dev"
                    className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
                  />
                </PropRow>
                <PropRow label="Repo URL">
                  <input
                    type="url"
                    value={activeProject.repoHref}
                    onChange={(e) =>
                      updateProject(activeProject.id, {
                        repoHref: e.target.value,
                      })
                    }
                    placeholder="https://github.com/…"
                    className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
                  />
                </PropRow>
                <PropRow label="Badge">
                  <input
                    type="text"
                    value={activeProject.badge ?? ""}
                    onChange={(e) =>
                      updateProject(activeProject.id, {
                        badge: e.target.value || undefined,
                      })
                    }
                    placeholder="300+ users"
                    className="ed-prop-input h-8 px-2.5"
                  />
                </PropRow>
                <PropRow label="Stars">
                  <input
                    type="number"
                    min={0}
                    value={activeProject.stars ?? 0}
                    onChange={(e) =>
                      updateProject(activeProject.id, {
                        stars: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="ed-prop-input h-8 w-24 px-2.5 font-mono tabular-nums"
                  />
                </PropRow>
              </InspectorGroup>

              <InspectorGroup title="Tech stack">
                <TechChipsEditor
                  chips={activeProject.stack}
                  onChange={(stack) =>
                    updateProject(activeProject.id, { stack })
                  }
                />
              </InspectorGroup>
            </div>
          );
        }

        return (
          <InspectorGroup
            title={`Projects (${data.projects.length})`}
            action={
              <button
                type="button"
                onClick={addProject}
                className="ed-press inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[11.5px] font-medium text-[var(--ed-selection)] hover:bg-[var(--ed-selection-tint)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Add</span>
              </button>
            }
          >
            <div className="-mx-1.5 space-y-1">
              {data.projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => {
                    setShowProjectUrlField(false);
                    setDetailTarget({ section: "projects", id: project.id });
                  }}
                  className="ed-list-row flex w-full cursor-pointer items-center gap-2.5 px-2 py-2 text-left"
                >
                  <span
                    style={{
                      background: project.imageSrc
                        ? undefined
                        : `linear-gradient(135deg, ${project.accentFrom}, ${project.accentTo})`,
                    }}
                    className="h-8 w-11 shrink-0 overflow-hidden rounded-[6px] border border-[var(--ed-border)]"
                  >
                    {project.imageSrc && (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={project.imageSrc}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium leading-tight text-[var(--color-text-heading)]">
                      {project.title || "Untitled project"}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[10.5px] text-[var(--color-text-muted)]">
                      <span>{project.stack.length} tags</span>
                      {typeof project.stars === "number" && project.stars > 0 && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-0.5">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            {project.stars}
                          </span>
                        </>
                      )}
                      {project.liveHref && (
                        <>
                          <span>·</span>
                          <span>Live</span>
                        </>
                      )}
                    </p>
                  </div>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </InspectorGroup>
        );
      }

      case "blogs": {
        const addBlog = () => {
          const nextId = `blog_${Date.now()}`;
          const created: VinitBlog = {
            id: nextId,
            title: "New Article Title",
            description: "A concise 1–2 sentence summary of your article.",
            readTime: "4 min read",
            href: "https://medium.com",
          };
          onChangeData((prev) => ({
            ...prev,
            blogs: [...prev.blogs, created],
          }));
          setDetailTarget({ section: "blogs", id: nextId });
        };

        const updateBlog = (id: string, patch: Partial<VinitBlog>) => {
          onChangeData((prev) => ({
            ...prev,
            blogs: prev.blogs.map((b) =>
              b.id === id ? { ...b, ...patch } : b
            ),
          }));
        };

        const activeBlog = activeDetailId
          ? data.blogs.find((b) => b.id === activeDetailId) ?? null
          : null;

        if (activeBlog) {
          return (
            <div className="ed-drill-in">
              <DetailHeader
                backLabel="Blogs"
                onBack={() => setDetailTarget(null)}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      onChangeData((prev) => ({
                        ...prev,
                        blogs: prev.blogs.filter((b) => b.id !== activeBlog.id),
                      }));
                      setDetailTarget(null);
                    }}
                    aria-label={`Delete ${activeBlog.title}`}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                }
              />
              <InspectorGroup title="Article details">
                <PropStack label="Title">
                  <input
                    type="text"
                    value={activeBlog.title}
                    onChange={(e) =>
                      updateBlog(activeBlog.id, { title: e.target.value })
                    }
                    className="ed-prop-input h-8 px-2.5 font-medium"
                  />
                </PropStack>
                <PropRow label="Read time">
                  <input
                    type="text"
                    value={activeBlog.readTime}
                    onChange={(e) =>
                      updateBlog(activeBlog.id, { readTime: e.target.value })
                    }
                    className="ed-prop-input h-8 px-2.5"
                  />
                </PropRow>
                <PropRow label="URL">
                  <input
                    type="url"
                    value={activeBlog.href}
                    onChange={(e) =>
                      updateBlog(activeBlog.id, { href: e.target.value })
                    }
                    placeholder="https://…"
                    className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
                  />
                </PropRow>
                <PropStack label="Summary">
                  <textarea
                    rows={4}
                    value={activeBlog.description}
                    onChange={(e) =>
                      updateBlog(activeBlog.id, { description: e.target.value })
                    }
                    className="ed-prop-input resize-y px-2.5 py-2 leading-relaxed"
                  />
                </PropStack>
              </InspectorGroup>
            </div>
          );
        }

        return (
          <InspectorGroup
            title={`Posts (${data.blogs.length})`}
            action={
              <button
                type="button"
                onClick={addBlog}
                className="ed-press inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[11.5px] font-medium text-[var(--ed-selection)] hover:bg-[var(--ed-selection-tint)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Add</span>
              </button>
            }
          >
            <div className="-mx-1.5 space-y-0.5">
              {data.blogs.map((blog) => (
                <button
                  key={blog.id}
                  type="button"
                  onClick={() =>
                    setDetailTarget({ section: "blogs", id: blog.id })
                  }
                  className="ed-list-row flex w-full cursor-pointer items-center gap-2 px-2 py-2 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium leading-tight text-[var(--color-text-heading)]">
                      {blog.title || "Untitled post"}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10.5px] text-[var(--color-text-muted)]">
                      {blog.readTime} · {summarizeUrl(blog.href)}
                    </p>
                  </div>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </InspectorGroup>
        );
      }

      case "achievements": {
        const addAchievement = () => {
          const nextId = `ach_${Date.now()}`;
          const created: VinitAchievement = {
            id: nextId,
            award: "1st Place",
            title: "Hackathon or Role",
            location: "Remote",
            year: "2026",
            highlight: "Top 1% of participants",
            description: "Highlight your impact and key outcome here.",
          };
          onChangeData((prev) => ({
            ...prev,
            achievements: [...prev.achievements, created],
          }));
          setDetailTarget({ section: "achievements", id: nextId });
        };

        const updateItem = (id: string, patch: Partial<VinitAchievement>) => {
          onChangeData((prev) => ({
            ...prev,
            achievements: prev.achievements.map((a) =>
              a.id === id ? { ...a, ...patch } : a
            ),
          }));
        };

        const activeAch = activeDetailId
          ? data.achievements.find((a) => a.id === activeDetailId) ?? null
          : null;

        if (activeAch) {
          return (
            <div className="ed-drill-in">
              <DetailHeader
                backLabel="Achievements"
                onBack={() => setDetailTarget(null)}
                actions={
                  <button
                    type="button"
                    onClick={() => {
                      onChangeData((prev) => ({
                        ...prev,
                        achievements: prev.achievements.filter(
                          (a) => a.id !== activeAch.id
                        ),
                      }));
                      setDetailTarget(null);
                    }}
                    aria-label={`Delete ${activeAch.title}`}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                }
              />
              <InspectorGroup title="Entry details">
                <PropRow label="Award">
                  <input
                    type="text"
                    value={activeAch.award}
                    onChange={(e) =>
                      updateItem(activeAch.id, { award: e.target.value })
                    }
                    className="ed-prop-input h-8 px-2.5"
                  />
                </PropRow>
                <PropRow label="Event">
                  <input
                    type="text"
                    value={activeAch.title}
                    onChange={(e) =>
                      updateItem(activeAch.id, { title: e.target.value })
                    }
                    className="ed-prop-input h-8 px-2.5"
                  />
                </PropRow>
                <PropRow label="Location">
                  <input
                    type="text"
                    value={activeAch.location}
                    onChange={(e) =>
                      updateItem(activeAch.id, { location: e.target.value })
                    }
                    className="ed-prop-input h-8 px-2.5"
                  />
                </PropRow>
                <PropRow label="Year">
                  <input
                    type="text"
                    value={activeAch.year}
                    onChange={(e) =>
                      updateItem(activeAch.id, { year: e.target.value })
                    }
                    className="ed-prop-input h-8 w-24 px-2.5 font-mono"
                  />
                </PropRow>
                <PropRow label="Highlight">
                  <input
                    type="text"
                    value={activeAch.highlight}
                    onChange={(e) =>
                      updateItem(activeAch.id, { highlight: e.target.value })
                    }
                    className="ed-prop-input h-8 px-2.5"
                  />
                </PropRow>
                <PropRow label="Certificate">
                  <input
                    type="url"
                    value={activeAch.certificateUrl ?? ""}
                    onChange={(e) =>
                      updateItem(activeAch.id, {
                        certificateUrl: e.target.value.trim() || undefined,
                      })
                    }
                    placeholder="https://…"
                    className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
                  />
                </PropRow>
                <PropStack label="Description">
                  <textarea
                    rows={3}
                    value={activeAch.description}
                    onChange={(e) =>
                      updateItem(activeAch.id, { description: e.target.value })
                    }
                    className="ed-prop-input resize-y px-2.5 py-2 leading-relaxed"
                  />
                </PropStack>
              </InspectorGroup>
            </div>
          );
        }

        return (
          <InspectorGroup
            title={`Entries (${data.achievements.length})`}
            action={
              <button
                type="button"
                onClick={addAchievement}
                className="ed-press inline-flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 text-[11.5px] font-medium text-[var(--ed-selection)] hover:bg-[var(--ed-selection-tint)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Add</span>
              </button>
            }
          >
            <div className="-mx-1.5 space-y-0.5">
              {data.achievements.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setDetailTarget({ section: "achievements", id: item.id })
                  }
                  className="ed-list-row flex w-full cursor-pointer items-center gap-2 px-2 py-2 text-left"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12.5px] font-medium leading-tight text-[var(--color-text-heading)]">
                      {item.award} — {item.title}
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] text-[var(--color-text-muted)]">
                      {item.location} · {item.year}
                    </p>
                  </div>
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </InspectorGroup>
        );
      }

      case "tech-stack":
        return (
          <InspectorGroup title={`Skills (${data.techStack.length})`}>
            <TechChipsEditor
              chips={data.techStack}
              onChange={(techStack) =>
                onChangeData((prev) => ({ ...prev, techStack }))
              }
            />
          </InspectorGroup>
        );

      case "contact":
        return (
          <InspectorGroup title="Channels">
            <PropRow label="Email">
              <input
                type="email"
                value={data.contact.email}
                onChange={(e) =>
                  onChangeData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, email: e.target.value },
                  }))
                }
                placeholder="you@domain.com"
                className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
              />
            </PropRow>
            <PropRow label="Cal.com">
              <input
                type="url"
                value={data.contact.calHref}
                onChange={(e) =>
                  onChangeData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, calHref: e.target.value },
                  }))
                }
                placeholder="https://cal.com/you"
                className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
              />
            </PropRow>
            <PropRow label="X">
              <input
                type="url"
                value={data.contact.xHref}
                onChange={(e) =>
                  onChangeData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, xHref: e.target.value },
                  }))
                }
                placeholder="https://x.com/you"
                className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
              />
            </PropRow>
            <PropRow label="LinkedIn">
              <input
                type="url"
                value={data.contact.linkedinHref}
                onChange={(e) =>
                  onChangeData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, linkedinHref: e.target.value },
                  }))
                }
                placeholder="https://linkedin.com/in/you"
                className="ed-prop-input h-8 px-2.5 font-mono text-[11.5px]"
              />
            </PropRow>
          </InspectorGroup>
        );

      case "footer":
        return (
          <div className="divide-y divide-[var(--ed-border)]">
            <InspectorGroup title="Details">
              <PropRow label="Credit">
                <input
                  type="text"
                  value={data.footer.creditName}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, creditName: e.target.value },
                    }))
                  }
                  className="ed-prop-input h-8 px-2.5"
                />
              </PropRow>
              <PropRow label="Location">
                <input
                  type="text"
                  value={data.footer.location}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, location: e.target.value },
                    }))
                  }
                  className="ed-prop-input h-8 px-2.5"
                />
              </PropRow>
              <PropRow label="Visitors">
                <input
                  type="text"
                  value={data.footer.visitorLabel}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, visitorLabel: e.target.value },
                    }))
                  }
                  className="ed-prop-input h-8 px-2.5 font-mono text-[12px]"
                />
              </PropRow>
            </InspectorGroup>

            <CleanSocialList
              socials={data.footer.socials}
              onChange={(socials) =>
                onChangeData((prev) => ({
                  ...prev,
                  footer: { ...prev.footer, socials },
                }))
              }
            />
          </div>
        );
    }
  };

  return (
    <div className="flex h-full flex-col bg-[var(--ed-panel-bg)] text-[var(--color-text-primary)]">
      {/* 1. Clean Top Mode Tabs: Section | Page */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-[var(--ed-border)] px-3">
        <div
          role="tablist"
          aria-label="Inspector scope"
          className="inline-flex items-center gap-0.5 rounded-[8px] bg-[var(--ed-input-bg)] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "section"}
            onClick={() => {
              if (!selectedSectionId) {
                onSelectSection?.("about");
              }
            }}
            className={`h-7 cursor-pointer rounded-[6px] px-2.5 text-[12px] font-medium transition-colors ${
              activeTab === "section"
                ? "bg-[var(--ed-surface)] text-[var(--color-text-heading)] shadow-xs"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            }`}
          >
            Section
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "page"}
            onClick={() => {
              setSectionPickerOpen(false);
              setDetailTarget(null);
              onSelectSection?.(null);
            }}
            className={`h-7 cursor-pointer rounded-[6px] px-2.5 text-[12px] font-medium transition-colors ${
              activeTab === "page"
                ? "bg-[var(--ed-surface)] text-[var(--color-text-heading)] shadow-xs"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            }`}
          >
            Page
          </button>
        </div>

        <div className="flex items-center gap-1">
          {activeTab === "page" && (
            <a
              href={`https://bragpage.dev/${pageSlug}`}
              onClick={(e) => {
                e.preventDefault();
                void handleCopySlug();
              }}
              title="Copy portfolio link"
              className="inline-flex h-7 items-center gap-1 rounded-md px-2 font-mono text-[11px] text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
            >
              <span>/{pageSlug}</span>
              <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
            </a>
          )}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close inspector"
              className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Contextual Section Jumper + Visibility Switch (Section tab only) */}
      {activeTab === "section" && selectedSectionId && (
        <div className="relative flex shrink-0 items-center justify-between gap-2 border-b border-[var(--ed-border)] px-3 py-2">
          <button
            type="button"
            onClick={() => setSectionPickerOpen((v) => !v)}
            aria-expanded={sectionPickerOpen}
            className="ed-press inline-flex min-w-0 cursor-pointer items-center gap-2 rounded-[7px] px-1.5 py-1 text-left hover:bg-[var(--color-hover-ghost)]"
          >
            <HeaderIcon
              className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]"
              strokeWidth={1.9}
            />
            <span className="truncate text-[13px] font-semibold tracking-[-0.01em] text-[var(--color-text-heading)]">
              {meta?.label ?? "Section"}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-transform duration-150 ${
                sectionPickerOpen ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onToggleSectionVisibility(selectedSectionId)}
            aria-pressed={!isHidden}
            className={`ed-press inline-flex h-6 shrink-0 cursor-pointer items-center rounded-full border px-2 text-[11px] font-medium transition-colors ${
              isHidden
                ? "border-[var(--ed-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text-heading)]"
                : "border-[var(--ed-border-strong)] bg-[var(--ed-surface)] text-[var(--color-text-heading)]"
            }`}
          >
            <span>{isHidden ? "Hidden" : "Visible"}</span>
          </button>

          {/* Quick Section Switcher Dropdown */}
          {sectionPickerOpen && (
            <div className="ed-popover absolute top-full right-3 left-3 z-30 mt-1 p-1">
              {orderedSections.map((sec) => {
                const Icon = SECTION_ICONS[sec.id];
                const isActive = sec.id === selectedSectionId;
                const secHidden = data.hiddenSections.includes(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setSectionPickerOpen(false);
                      setDetailTarget(null);
                      onSelectSection?.(sec.id);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1.5 text-left text-[12px] transition-colors ${
                      isActive
                        ? "bg-[var(--ed-selection-tint)] font-medium text-[var(--ed-selection)]"
                        : "text-[var(--color-text-primary)] hover:bg-[var(--color-hover-ghost)]"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon className="h-3.5 w-3.5 shrink-0 opacity-75" strokeWidth={1.8} />
                      <span className={`truncate ${secHidden ? "line-through opacity-55" : ""}`}>
                        {sec.label}
                      </span>
                    </span>
                    {isActive && <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. Calm Scrollable Body */}
      <div className="bp-scroll flex-1 overflow-y-auto overscroll-contain">
        {activeTab === "page" ? renderPageTab() : renderSectionTab()}
      </div>
    </div>
  );
}
