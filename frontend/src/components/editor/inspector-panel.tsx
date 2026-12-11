"use client";

import React, { useState } from "react";
import {
  Activity,
  ArrowDown,
  ArrowUp,
  AtSign,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  Copy,
  Cpu,
  Eye,
  EyeOff,
  FolderGit2,
  Globe,
  Link2,
  Mail,
  PanelBottom,
  PanelTop,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  User,
  X,
} from "lucide-react";
import { VINIT_SECTIONS_META } from "@/components/portfolio/vinit/vinit-template";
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

const SOCIAL_PLATFORMS: Array<{
  value: VinitSocialLink["platform"];
  label: string;
}> = [
  { value: "github", label: "GitHub" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X / Twitter" },
  { value: "leetcode", label: "LeetCode" },
  { value: "medium", label: "Medium" },
  { value: "producthunt", label: "Product Hunt" },
  { value: "email", label: "Email" },
  { value: "calendar", label: "Calendar" },
];

const PROJECT_GRADIENTS: Array<{ label: string; from: string; to: string }> = [
  { label: "Indigo", from: "#1d1d3b", to: "#312e81" },
  { label: "Emerald", from: "#0d2820", to: "#065f46" },
  { label: "Amber", from: "#2d1d0b", to: "#92400e" },
  { label: "Rose", from: "#2d111e", to: "#9f1239" },
  { label: "Slate", from: "#18181b", to: "#3f3f46" },
  { label: "Sky", from: "#0c233a", to: "#075985" },
];

const HEATMAP_SWATCHES = ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"];

const inputCls = "ed-field h-8 px-2.5";
const textareaCls = "ed-field resize-y px-2.5 py-2 leading-relaxed";

function PropertyCard({
  title,
  action,
  children,
}: {
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="ed-card space-y-2.5 p-3">
      {(title || action) && (
        <div className="flex items-center justify-between gap-2">
          {title && (
            <h3 className="text-[10.5px] font-semibold tracking-[0.06em] uppercase text-[var(--color-text-muted)]">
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

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-[11px] font-medium text-[var(--color-text-secondary)]">
          {label}
        </label>
        {hint && (
          <span className="text-[10px] text-[var(--color-text-muted)] opacity-70">
            {hint}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function IconInput({
  icon: Icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  return (
    <div className="relative flex items-center">
      <Icon
        className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--color-text-muted)]"
        strokeWidth={1.85}
        aria-hidden="true"
      />
      <input {...props} className={`${inputCls} pl-8 ${props.className ?? ""}`} />
    </div>
  );
}

function SocialLinksEditor({
  socials,
  onChange,
}: {
  socials: VinitSocialLink[];
  onChange: (next: VinitSocialLink[]) => void;
}) {
  const addSocial = () => {
    onChange([
      ...socials,
      { platform: "github", label: "GitHub", href: "https://github.com" },
    ]);
  };

  const updateSocial = (idx: number, patch: Partial<VinitSocialLink>) => {
    onChange(socials.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const removeSocial = (idx: number) => {
    onChange(socials.filter((_, i) => i !== idx));
  };

  return (
    <PropertyCard
      title={`Social Links (${socials.length})`}
      action={
        <button
          type="button"
          onClick={addSocial}
          className="ed-press inline-flex cursor-pointer items-center gap-1 rounded-md bg-[var(--ed-selection-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ed-selection)]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>Add</span>
        </button>
      }
    >
      <div className="space-y-2">
        {socials.map((item, idx) => (
          <div
            key={`${item.platform}-${idx}`}
            className="space-y-1.5 rounded-[9px] border border-[var(--ed-border)] bg-[var(--ed-panel-bg)] p-2"
          >
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Social platform"
                value={item.platform}
                onChange={(e) => {
                  const platform = e.target
                    .value as VinitSocialLink["platform"];
                  const found = SOCIAL_PLATFORMS.find(
                    (p) => p.value === platform
                  );
                  updateSocial(idx, {
                    platform,
                    label: found?.label ?? item.label,
                  });
                }}
                className="ed-field h-7 flex-1 cursor-pointer px-2 text-[11.5px] font-medium"
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeSocial(idx)}
                aria-label={`Remove ${item.label}`}
                className="ed-press inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <IconInput
              icon={Link2}
              type="url"
              value={item.href}
              onChange={(e) => updateSocial(idx, { href: e.target.value })}
              placeholder="https://..."
              aria-label={`${item.label} URL`}
            />
          </div>
        ))}
        {socials.length === 0 && (
          <p className="rounded-[8px] border border-dashed border-[var(--ed-border-strong)] px-3 py-3 text-center text-[11.5px] text-[var(--color-text-muted)]">
            No social links yet. Click Add above.
          </p>
        )}
      </div>
    </PropertyCard>
  );
}

function TechChipsEditor({
  chips,
  onChange,
  placeholder = "Add stack item & press Enter",
}: {
  chips: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const addChip = () => {
    const cleaned = draft.trim();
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
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addChip();
            }
          }}
          placeholder={placeholder}
          className={`${inputCls} flex-1`}
        />
        <button
          type="button"
          onClick={addChip}
          aria-label="Add item"
          className="ed-press inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] bg-[var(--ed-selection)] text-white shadow-xs hover:brightness-110"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {chips.map((chip) => (
          <span
            key={chip}
            className="inline-flex items-center gap-1.5 rounded-[7px] border border-[var(--ed-border)] bg-[var(--ed-panel-bg)] py-1 pr-1.5 pl-2 text-[11px] font-medium text-[var(--color-text-heading)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--ed-selection)]/70" />
            <span>{chip}</span>
            <button
              type="button"
              onClick={() => onChange(chips.filter((c) => c !== chip))}
              aria-label={`Remove ${chip}`}
              className="ed-press inline-flex h-4 w-4 cursor-pointer items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
            >
              <X className="h-2.5 w-2.5" aria-hidden="true" />
            </button>
          </span>
        ))}
        {chips.length === 0 && (
          <p className="w-full rounded-[8px] border border-dashed border-[var(--ed-border-strong)] py-2.5 text-center text-[11px] text-[var(--color-text-muted)]">
            No items yet.
          </p>
        )}
      </div>
    </div>
  );
}

interface InspectorPanelProps {
  data: VinitTemplateData;
  title: string;
  canEditTitle: boolean;
  pageSlug: string;
  selectedSectionId: VinitSectionId | null;
  onChangeTitle: (next: string) => void;
  onChangeData: (updater: (prev: VinitTemplateData) => VinitTemplateData) => void;
  onToggleSectionVisibility: (id: VinitSectionId) => void;
  onCloseMobile?: () => void;
}

export function InspectorPanel({
  data,
  title,
  canEditTitle,
  pageSlug,
  selectedSectionId,
  onChangeTitle,
  onChangeData,
  onToggleSectionVisibility,
  onCloseMobile,
}: InspectorPanelProps) {
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [openProjectId, setOpenProjectId] = useState<string | null>(
    data.projects[0]?.id ?? null
  );
  const [openBlogId, setOpenBlogId] = useState<string | null>(
    data.blogs[0]?.id ?? null
  );
  const [openAchievementId, setOpenAchievementId] = useState<string | null>(
    data.achievements[0]?.id ?? null
  );

  const meta = selectedSectionId
    ? VINIT_SECTIONS_META.find((m) => m.id === selectedSectionId) ?? null
    : null;
  const HeaderIcon = selectedSectionId
    ? SECTION_ICONS[selectedSectionId]
    : SlidersHorizontal;
  const isHidden = selectedSectionId
    ? data.hiddenSections.includes(selectedSectionId)
    : false;

  const handleCopySlug = async () => {
    try {
      await navigator.clipboard.writeText(`https://bragpage.dev/${pageSlug}`);
      setCopiedSlug(true);
      setTimeout(() => setCopiedSlug(false), 1600);
    } catch {
      // Ignore clipboard error
    }
  };

  const renderContent = () => {
    if (!selectedSectionId) {
      const total = data.sectionOrder.length;
      const visibleCount = total - data.hiddenSections.length;
      const pct = Math.round((visibleCount / total) * 100);

      return (
        <div className="space-y-3">
          <PropertyCard title="General">
            <Field label="Portfolio Title">
              <input
                type="text"
                value={title}
                disabled={!canEditTitle}
                onChange={(e) => onChangeTitle(e.target.value)}
                maxLength={120}
                className={`${inputCls} disabled:opacity-60`}
              />
            </Field>

            <Field label="Public URL">
              <div className="flex items-center gap-1.5">
                <div className="flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-panel-bg)] px-2.5 font-mono text-[11.5px] text-[var(--color-text-secondary)]">
                  <Globe className="h-3 w-3 shrink-0 text-[var(--ed-selection)]" />
                  <span className="truncate">bragpage.dev/{pageSlug}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopySlug}
                  aria-label="Copy public URL"
                  className="ed-press inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-panel-bg)] text-[var(--color-text-muted)] hover:border-[var(--ed-border-strong)] hover:text-[var(--color-text-heading)]"
                >
                  {copiedSlug ? (
                    <Check className="h-3.5 w-3.5 text-[var(--color-success-text)]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </Field>
          </PropertyCard>

          {/* Visual Mini-Preview Theme Switcher */}
          <PropertyCard title="Portfolio Theme">
            <div className="grid grid-cols-2 gap-2">
              {(["dark", "light"] as const).map((mode) => {
                const active = data.mode === mode;
                const darkCard = mode === "dark";
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onChangeData((prev) => ({ ...prev, mode }))}
                    aria-pressed={active}
                    className={`ed-press group flex cursor-pointer flex-col overflow-hidden rounded-[10px] border p-1.5 text-left transition-all ${
                      active
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] ring-1 ring-[var(--ed-selection)]/30"
                        : "border-[var(--ed-border)] bg-[var(--ed-panel-bg)] hover:border-[var(--ed-border-strong)]"
                    }`}
                  >
                    {/* Mini Artboard Swatch */}
                    <div
                      style={{
                        backgroundColor: darkCard ? "#0d0d10" : "#fcfcfb",
                      }}
                      className="mb-1.5 h-11 w-full rounded-[6px] border border-black/10 p-2 dark:border-white/10"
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
                        className={`mt-1.5 h-1 w-12 rounded-full ${
                          darkCard ? "bg-white/20" : "bg-black/15"
                        }`}
                      />
                      <div className="mt-1.5 grid grid-cols-2 gap-1">
                        <span
                          className={`h-2.5 rounded-[2px] ${
                            darkCard ? "bg-white/10" : "bg-black/8"
                          }`}
                        />
                        <span
                          className={`h-2.5 rounded-[2px] ${
                            darkCard ? "bg-white/10" : "bg-black/8"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between px-0.5">
                      <span className="text-[11.5px] font-semibold capitalize text-[var(--color-text-heading)]">
                        {mode}
                      </span>
                      {active && (
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[var(--ed-selection)] text-white">
                          <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </PropertyCard>

          {/* Layout Status Card */}
          <PropertyCard title="Structure">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[var(--color-text-secondary)]">
                  Visible sections
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-[var(--color-text-heading)] tabular-nums">
                  {visibleCount} / {total}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--ed-canvas-bg)]">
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
              className="ed-press inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-panel-bg)] text-[11.5px] font-medium text-[var(--color-text-secondary)] hover:border-[var(--ed-border-strong)] hover:text-[var(--color-text-heading)]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset order &amp; visibility</span>
            </button>
          </PropertyCard>
        </div>
      );
    }

    switch (selectedSectionId) {
      case "navbar":
        return (
          <PropertyCard
            title={`Navigation Links (${data.navLinks.length})`}
            action={
              <button
                type="button"
                onClick={() =>
                  onChangeData((prev) => ({
                    ...prev,
                    navLinks: [
                      ...prev.navLinks,
                      { label: "New Link", href: "#contact" },
                    ],
                  }))
                }
                className="ed-press inline-flex cursor-pointer items-center gap-1 rounded-md bg-[var(--ed-selection-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ed-selection)]"
              >
                <Plus className="h-3 w-3" />
                <span>Add</span>
              </button>
            }
          >
            <div className="space-y-2">
              {data.navLinks.map((link, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 rounded-[9px] border border-[var(--ed-border)] bg-[var(--ed-panel-bg)] p-2"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={link.label}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          navLinks: prev.navLinks.map((n, i) =>
                            i === idx ? { ...n, label: e.target.value } : n
                          ),
                        }))
                      }
                      placeholder="Label"
                      className={`${inputCls} flex-1 font-medium`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          navLinks: prev.navLinks.filter((_, i) => i !== idx),
                        }))
                      }
                      aria-label={`Remove ${link.label}`}
                      className="ed-press inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <IconInput
                    icon={Link2}
                    type="text"
                    value={link.href}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        navLinks: prev.navLinks.map((n, i) =>
                          i === idx ? { ...n, href: e.target.value } : n
                        ),
                      }))
                    }
                    placeholder="#projects or https://..."
                    className="font-mono text-[11.5px]"
                  />
                </div>
              ))}
            </div>
          </PropertyCard>
        );

      case "about":
        return (
          <div className="space-y-3">
            <PropertyCard title="Identity">
              <div className="grid grid-cols-2 gap-2">
                <Field label="Greeting">
                  <input
                    type="text"
                    value={data.hero.greeting}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        hero: { ...prev.hero, greeting: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </Field>
                <Field label="Display Name">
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
                    className={inputCls}
                  />
                </Field>
              </div>
            </PropertyCard>

            {/* Avatar Preview + Inputs Card */}
            <PropertyCard title="Avatar Badge">
              <div className="flex items-center gap-3">
                <div className="relative flex h-12 w-12 shrink-0 -rotate-6 items-center justify-center overflow-hidden rounded-[13px] border border-[var(--ed-border-strong)] bg-[var(--ed-panel-bg)] shadow-xs">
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

                <div className="min-w-0 flex-1 space-y-2">
                  <Field label="Initials" hint="fallback">
                    <input
                      type="text"
                      maxLength={3}
                      value={data.hero.avatarInitials}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          hero: {
                            ...prev.hero,
                            avatarInitials: e.target.value
                              .toUpperCase()
                              .slice(0, 3),
                          },
                        }))
                      }
                      className={`${inputCls} font-mono uppercase`}
                    />
                  </Field>
                </div>
              </div>

              <Field label="Image URL" hint="optional">
                <IconInput
                  icon={Link2}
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
                  placeholder="https://..."
                />
              </Field>
            </PropertyCard>

            {/* Bio Tip */}
            <div className="flex items-start gap-2 rounded-[10px] border border-[var(--ed-selection)]/20 bg-[var(--ed-selection-tint)] px-3 py-2.5 text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
              <Sparkles
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--ed-selection)]"
                aria-hidden="true"
              />
              <span>
                Select any text inside the bio on the canvas to open the floating
                rich-text formatting menu.
              </span>
            </div>

            <SocialLinksEditor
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
          <div className="space-y-3">
            <PropertyCard
              title="Heatmap Counters"
              action={
                <div className="flex items-center gap-[3px]" aria-hidden="true">
                  {HEATMAP_SWATCHES.map((c) => (
                    <span
                      key={c}
                      style={{ backgroundColor: c }}
                      className="h-2.5 w-2.5 rounded-[2px]"
                    />
                  ))}
                </div>
              }
            >
              <div className="grid grid-cols-2 gap-2">
                <Field label="GitHub">
                  <input
                    type="number"
                    min={0}
                    value={data.activity.githubTotal}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        activity: {
                          ...prev.activity,
                          githubTotal: Math.max(0, Number(e.target.value) || 0),
                        },
                      }))
                    }
                    className={`${inputCls} font-mono tabular-nums`}
                  />
                </Field>
                <Field label="LeetCode">
                  <input
                    type="number"
                    min={0}
                    value={data.activity.leetcodeTotal}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        activity: {
                          ...prev.activity,
                          leetcodeTotal: Math.max(
                            0,
                            Number(e.target.value) || 0
                          ),
                        },
                      }))
                    }
                    className={`${inputCls} font-mono tabular-nums`}
                  />
                </Field>
              </div>
              <Field label="Period Label">
                <input
                  type="text"
                  value={data.activity.yearLabel}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      activity: { ...prev.activity, yearLabel: e.target.value },
                    }))
                  }
                  placeholder="LAST 12 MONTHS"
                  className={`${inputCls} font-mono`}
                />
              </Field>
            </PropertyCard>

            <div className="rounded-[10px] border border-dashed border-[var(--ed-border-strong)] bg-[var(--ed-surface)]/50 px-3 py-2.5 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
              Live GitHub &amp; LeetCode handle syncing will connect here in an
              upcoming milestone.
            </div>
          </div>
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
          setOpenProjectId(nextId);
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

        const deleteProject = (id: string) => {
          onChangeData((prev) => ({
            ...prev,
            projects: prev.projects.filter((p) => p.id !== id),
          }));
        };

        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10.5px] font-semibold tracking-[0.06em] uppercase text-[var(--color-text-muted)]">
                Cards ({data.projects.length})
              </span>
              <button
                type="button"
                onClick={addProject}
                className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[var(--ed-selection)] px-2.5 text-[11px] font-semibold text-white shadow-xs hover:brightness-110"
              >
                <Plus className="h-3 w-3" />
                <span>Add Project</span>
              </button>
            </div>

            <div className="space-y-2">
              {data.projects.map((project, idx) => {
                const isOpen = openProjectId === project.id;
                return (
                  <div
                    key={project.id}
                    className="ed-card ed-card-interactive overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenProjectId(isOpen ? null : project.id)
                        }
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                      >
                        {/* Mini Cover / Gradient Swatch */}
                        <span
                          style={{
                            background: project.imageSrc
                              ? undefined
                              : `linear-gradient(135deg, ${project.accentFrom}, ${project.accentTo})`,
                          }}
                          className="relative h-6 w-6 shrink-0 overflow-hidden rounded-[6px] border border-white/15 shadow-2xs"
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
                          <p className="truncate text-[12px] font-semibold leading-tight text-[var(--color-text-heading)]">
                            {project.title || "Untitled Project"}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-[var(--color-text-muted)]">
                            <span>{project.stack.length} tags</span>
                            {typeof project.stars === "number" &&
                              project.stars > 0 && (
                                <>
                                  <span>·</span>
                                  <span className="inline-flex items-center gap-0.5">
                                    <Star className="h-2.5 w-2.5 fill-current" />
                                    {project.stars}
                                  </span>
                                </>
                              )}
                          </p>
                        </div>

                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <div className="flex shrink-0 items-center gap-0.5 border-l border-[var(--ed-border)] pl-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveProject(idx, -1)}
                          aria-label="Move project up"
                          className="ed-press inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:opacity-25"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === data.projects.length - 1}
                          onClick={() => moveProject(idx, 1)}
                          aria-label="Move project down"
                          className="ed-press inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)] disabled:opacity-25"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(project.id)}
                          aria-label={`Delete ${project.title}`}
                          className="ed-press inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <div className="ed-acc-body" data-open={isOpen}>
                      <div className="ed-acc-inner">
                        <div className="space-y-2.5 border-t border-[var(--ed-border)] px-3 py-3">
                          <Field label="Title">
                            <input
                              type="text"
                              value={project.title}
                              onChange={(e) =>
                                updateProject(project.id, {
                                  title: e.target.value,
                                })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Description">
                            <textarea
                              rows={3}
                              value={project.description}
                              onChange={(e) =>
                                updateProject(project.id, {
                                  description: e.target.value,
                                })
                              }
                              className={textareaCls}
                            />
                          </Field>
                          <Field label="Live URL" hint="optional">
                            <IconInput
                              icon={Globe}
                              type="url"
                              value={project.liveHref ?? ""}
                              onChange={(e) =>
                                updateProject(project.id, {
                                  liveHref: e.target.value.trim() || undefined,
                                })
                              }
                              placeholder="https://myproject.dev"
                            />
                          </Field>
                          <Field label="Repository URL">
                            <IconInput
                              icon={Link2}
                              type="url"
                              value={project.repoHref}
                              onChange={(e) =>
                                updateProject(project.id, {
                                  repoHref: e.target.value,
                                })
                              }
                              placeholder="https://github.com/..."
                            />
                          </Field>
                          <div className="grid grid-cols-2 gap-2">
                            <Field label="Ribbon Badge" hint="optional">
                              <input
                                type="text"
                                value={project.badge ?? ""}
                                onChange={(e) =>
                                  updateProject(project.id, {
                                    badge: e.target.value || undefined,
                                  })
                                }
                                placeholder="Winner / OSS"
                                className={inputCls}
                              />
                            </Field>
                            <Field label="GitHub Stars">
                              <input
                                type="number"
                                min={0}
                                value={project.stars ?? 0}
                                onChange={(e) =>
                                  updateProject(project.id, {
                                    stars: Math.max(
                                      0,
                                      Number(e.target.value) || 0
                                    ),
                                  })
                                }
                                className={`${inputCls} font-mono tabular-nums`}
                              />
                            </Field>
                          </div>
                          <Field label="Cover Image URL" hint="optional">
                            <IconInput
                              icon={Link2}
                              type="url"
                              value={project.imageSrc ?? ""}
                              onChange={(e) =>
                                updateProject(project.id, {
                                  imageSrc: e.target.value.trim() || undefined,
                                })
                              }
                              placeholder="https://..."
                            />
                          </Field>
                          <Field label="Cover Gradient">
                            <div className="flex flex-wrap gap-1.5">
                              {PROJECT_GRADIENTS.map((g) => {
                                const active =
                                  project.accentFrom === g.from &&
                                  project.accentTo === g.to;
                                return (
                                  <button
                                    key={g.label}
                                    type="button"
                                    title={g.label}
                                    aria-label={`Gradient ${g.label}`}
                                    onClick={() =>
                                      updateProject(project.id, {
                                        accentFrom: g.from,
                                        accentTo: g.to,
                                      })
                                    }
                                    style={{
                                      background: `linear-gradient(135deg, ${g.from}, ${g.to})`,
                                    }}
                                    className={`ed-press flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/20 ${
                                      active
                                        ? "ring-2 ring-[var(--ed-selection)] ring-offset-2 ring-offset-[var(--ed-surface)]"
                                        : "hover:scale-105"
                                    }`}
                                  >
                                    {active && (
                                      <Check
                                        className="h-3 w-3 text-white"
                                        strokeWidth={2.5}
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </Field>
                          <Field label="Tech Stack">
                            <TechChipsEditor
                              chips={project.stack}
                              onChange={(stack) =>
                                updateProject(project.id, { stack })
                              }
                              placeholder="Add tech & press Enter"
                            />
                          </Field>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
          setOpenBlogId(nextId);
        };

        const updateBlog = (id: string, patch: Partial<VinitBlog>) => {
          onChangeData((prev) => ({
            ...prev,
            blogs: prev.blogs.map((b) =>
              b.id === id ? { ...b, ...patch } : b
            ),
          }));
        };

        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10.5px] font-semibold tracking-[0.06em] uppercase text-[var(--color-text-muted)]">
                Posts ({data.blogs.length})
              </span>
              <button
                type="button"
                onClick={addBlog}
                className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[var(--ed-selection)] px-2.5 text-[11px] font-semibold text-white shadow-xs hover:brightness-110"
              >
                <Plus className="h-3 w-3" />
                <span>Add Post</span>
              </button>
            </div>

            <div className="space-y-2">
              {data.blogs.map((blog) => {
                const isOpen = openBlogId === blog.id;
                return (
                  <div
                    key={blog.id}
                    className="ed-card ed-card-interactive overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-2">
                      <button
                        type="button"
                        onClick={() => setOpenBlogId(isOpen ? null : blog.id)}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold leading-tight text-[var(--color-text-heading)]">
                            {blog.title || "Untitled Post"}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-[var(--color-text-muted)]">
                            {blog.readTime}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            blogs: prev.blogs.filter((b) => b.id !== blog.id),
                          }))
                        }
                        aria-label={`Delete ${blog.title}`}
                        className="ed-press inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="ed-acc-body" data-open={isOpen}>
                      <div className="ed-acc-inner">
                        <div className="space-y-2.5 border-t border-[var(--ed-border)] px-3 py-3">
                          <Field label="Title">
                            <input
                              type="text"
                              value={blog.title}
                              onChange={(e) =>
                                updateBlog(blog.id, { title: e.target.value })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Summary">
                            <textarea
                              rows={3}
                              value={blog.description}
                              onChange={(e) =>
                                updateBlog(blog.id, {
                                  description: e.target.value,
                                })
                              }
                              className={textareaCls}
                            />
                          </Field>
                          <div className="grid grid-cols-2 gap-2">
                            <Field label="Read Time">
                              <input
                                type="text"
                                value={blog.readTime}
                                onChange={(e) =>
                                  updateBlog(blog.id, {
                                    readTime: e.target.value,
                                  })
                                }
                                className={inputCls}
                              />
                            </Field>
                            <Field label="Article URL">
                              <input
                                type="url"
                                value={blog.href}
                                onChange={(e) =>
                                  updateBlog(blog.id, { href: e.target.value })
                                }
                                className={inputCls}
                              />
                            </Field>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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
          setOpenAchievementId(nextId);
        };

        const updateAchievement = (
          id: string,
          patch: Partial<VinitAchievement>
        ) => {
          onChangeData((prev) => ({
            ...prev,
            achievements: prev.achievements.map((a) =>
              a.id === id ? { ...a, ...patch } : a
            ),
          }));
        };

        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <span className="text-[10.5px] font-semibold tracking-[0.06em] uppercase text-[var(--color-text-muted)]">
                Timeline ({data.achievements.length})
              </span>
              <button
                type="button"
                onClick={addAchievement}
                className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-[7px] bg-[var(--ed-selection)] px-2.5 text-[11px] font-semibold text-white shadow-xs hover:brightness-110"
              >
                <Plus className="h-3 w-3" />
                <span>Add Entry</span>
              </button>
            </div>

            <div className="space-y-2">
              {data.achievements.map((item) => {
                const isOpen = openAchievementId === item.id;
                return (
                  <div
                    key={item.id}
                    className="ed-card ed-card-interactive overflow-hidden"
                  >
                    <div className="flex items-center justify-between gap-1.5 px-2.5 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenAchievementId(isOpen ? null : item.id)
                        }
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)] transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[12px] font-semibold leading-tight text-[var(--color-text-heading)]">
                            {item.award} — {item.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-[var(--color-text-muted)]">
                            {item.location} · {item.year}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            achievements: prev.achievements.filter(
                              (a) => a.id !== item.id
                            ),
                          }))
                        }
                        aria-label={`Delete ${item.title}`}
                        className="ed-press inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="ed-acc-body" data-open={isOpen}>
                      <div className="ed-acc-inner">
                        <div className="space-y-2.5 border-t border-[var(--ed-border)] px-3 py-3">
                          <div className="grid grid-cols-2 gap-2">
                            <Field label="Award / Role">
                              <input
                                type="text"
                                value={item.award}
                                onChange={(e) =>
                                  updateAchievement(item.id, {
                                    award: e.target.value,
                                  })
                                }
                                className={inputCls}
                              />
                            </Field>
                            <Field label="Year">
                              <input
                                type="text"
                                value={item.year}
                                onChange={(e) =>
                                  updateAchievement(item.id, {
                                    year: e.target.value,
                                  })
                                }
                                className={`${inputCls} font-mono`}
                              />
                            </Field>
                          </div>
                          <Field label="Title / Event">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                updateAchievement(item.id, {
                                  title: e.target.value,
                                })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Location">
                            <input
                              type="text"
                              value={item.location}
                              onChange={(e) =>
                                updateAchievement(item.id, {
                                  location: e.target.value,
                                })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Highlight Tag">
                            <input
                              type="text"
                              value={item.highlight}
                              onChange={(e) =>
                                updateAchievement(item.id, {
                                  highlight: e.target.value,
                                })
                              }
                              className={inputCls}
                            />
                          </Field>
                          <Field label="Description">
                            <textarea
                              rows={3}
                              value={item.description}
                              onChange={(e) =>
                                updateAchievement(item.id, {
                                  description: e.target.value,
                                })
                              }
                              className={textareaCls}
                            />
                          </Field>
                          <Field label="Certificate URL" hint="optional">
                            <IconInput
                              icon={Link2}
                              type="url"
                              value={item.certificateUrl ?? ""}
                              onChange={(e) =>
                                updateAchievement(item.id, {
                                  certificateUrl:
                                    e.target.value.trim() || undefined,
                                })
                              }
                              placeholder="https://..."
                            />
                          </Field>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      case "tech-stack":
        return (
          <PropertyCard title={`Skills (${data.techStack.length})`}>
            <TechChipsEditor
              chips={data.techStack}
              onChange={(techStack) =>
                onChangeData((prev) => ({ ...prev, techStack }))
              }
              placeholder="Type a skill & press Enter…"
            />
          </PropertyCard>
        );

      case "contact":
        return (
          <PropertyCard title="Direct Channels">
            <Field label="Email Address">
              <IconInput
                icon={Mail}
                type="email"
                value={data.contact.email}
                onChange={(e) =>
                  onChangeData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, email: e.target.value },
                  }))
                }
                placeholder="you@domain.com"
              />
            </Field>
            <Field label="Booking / Cal.com">
              <IconInput
                icon={Calendar}
                type="url"
                value={data.contact.calHref}
                onChange={(e) =>
                  onChangeData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, calHref: e.target.value },
                  }))
                }
                placeholder="https://cal.com/you"
              />
            </Field>
            <Field label="X / Twitter">
              <IconInput
                icon={AtSign}
                type="url"
                value={data.contact.xHref}
                onChange={(e) =>
                  onChangeData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, xHref: e.target.value },
                  }))
                }
              />
            </Field>
            <Field label="LinkedIn">
              <IconInput
                icon={Briefcase}
                type="url"
                value={data.contact.linkedinHref}
                onChange={(e) =>
                  onChangeData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, linkedinHref: e.target.value },
                  }))
                }
              />
            </Field>
          </PropertyCard>
        );

      case "footer":
        return (
          <div className="space-y-3">
            <PropertyCard title="Footer Metadata">
              <Field label="Credit Name">
                <input
                  type="text"
                  value={data.footer.creditName}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      footer: { ...prev.footer, creditName: e.target.value },
                    }))
                  }
                  className={inputCls}
                />
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Location">
                  <input
                    type="text"
                    value={data.footer.location}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        footer: { ...prev.footer, location: e.target.value },
                      }))
                    }
                    className={inputCls}
                  />
                </Field>
                <Field label="Visitor Label">
                  <input
                    type="text"
                    value={data.footer.visitorLabel}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        footer: {
                          ...prev.footer,
                          visitorLabel: e.target.value,
                        },
                      }))
                    }
                    className={`${inputCls} font-mono`}
                  />
                </Field>
              </div>
            </PropertyCard>

            <SocialLinksEditor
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
      {/* Rich Contextual Inspector Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--ed-border)] bg-[var(--ed-bar-bg)]/60 px-3 py-2.5 select-none">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-[var(--ed-selection-tint)] text-[var(--ed-selection)] ring-1 ring-[var(--ed-selection)]/20">
            <HeaderIcon className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-[13px] font-semibold leading-tight tracking-[-0.01em] text-[var(--color-text-heading)]">
              {meta ? meta.label : "Page Settings"}
            </h2>
            <p className="mt-0.5 truncate text-[10.5px] leading-tight text-[var(--color-text-muted)]">
              {meta ? meta.summary : "Theme, route & layout defaults"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {selectedSectionId && (
            <button
              type="button"
              onClick={() => onToggleSectionVisibility(selectedSectionId)}
              title={isHidden ? "Show section" : "Hide section"}
              aria-label={isHidden ? "Show section" : "Hide section"}
              aria-pressed={!isHidden}
              className={`ed-press inline-flex h-6.5 cursor-pointer items-center gap-1 rounded-full border px-2 text-[10.5px] font-medium ${
                isHidden
                  ? "border-[var(--color-brand-accent)]/30 bg-[var(--color-brand-tint)] text-[var(--color-brand-accent-text)]"
                  : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:border-[var(--ed-border-strong)] hover:text-[var(--color-text-heading)]"
              }`}
            >
              {isHidden ? (
                <>
                  <EyeOff className="h-3 w-3" aria-hidden="true" />
                  <span>Hidden</span>
                </>
              ) : (
                <>
                  <Eye className="h-3 w-3 text-[var(--color-success-text)]" aria-hidden="true" />
                  <span>Visible</span>
                </>
              )}
            </button>
          )}

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close inspector panel"
              className="ed-press inline-flex h-6.5 w-6.5 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] lg:hidden"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable Card-Grouped Inspector Body */}
      <div className="bp-scroll flex-1 overflow-y-auto px-3 py-3">
        {renderContent()}
      </div>
    </div>
  );
}
