"use client";

import React, { useState } from "react";
import {
  Check,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import {
  BACKDROP_STYLE_OPTIONS,
  COLUMN_WIDTH_OPTIONS,
  DIVIDER_STYLE_OPTIONS,
  FRAME_STYLE_OPTIONS,
} from "@/components/portfolio/page-shell";
import { SECTION_REGISTRY } from "@/components/portfolio/registry";
import { SOCIAL_PLATFORMS } from "@/components/portfolio/vinit/brand-icons";
import { fetchGitHubHeatmap, fetchLeetCodeHeatmap } from "@/lib/integrations";
import type { VinitSocialPlatform } from "@/templates/vinit-developer";
import {
  isEmptySlot,
  normalizePortfolioLayout,
  type AchievementItem,
  type BlogItem,
  type EducationItem,
  type ExperienceItem,
  type NavLinkItem,
  type OssItem,
  type PortfolioDocument,
  type PortfolioLayout,
  type PortfolioMeta,
  type PortfolioSection,
  type PortfolioTheme,
  type ProjectItem,
  type SectionPropsMap,
  type SocialLinkItem,
} from "@/types/portfolio";

const ACCENT_SWATCHES = [
  { name: "Indigo", hex: "#4338ca" },
  { name: "Violet", hex: "#6366f1" },
  { name: "Coral", hex: "#ff4d1a" },
  { name: "Emerald", hex: "#059669" },
  { name: "Sky", hex: "#0284c7" },
  { name: "Amber", hex: "#d97706" },
  { name: "Rose", hex: "#e11d48" },
] as const;

const FONT_OPTIONS = [
  { id: "inter", label: "Inter Sans" },
  { id: "editorial", label: "Editorial Serif" },
  { id: "mono", label: "Monospace" },
] as const;

function FieldLabel({
  htmlFor,
  children,
}: {
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block text-[11.5px] font-semibold text-[var(--color-text-secondary)]"
    >
      {children}
    </label>
  );
}

const INPUT_CLS =
  "w-full rounded-lg border border-[var(--ed-border-strong)] bg-[var(--ed-input-bg)] px-2.5 py-1.5 text-[16px] text-[var(--color-text-heading)] outline-none transition-colors placeholder:text-[var(--color-text-muted)]/60 focus:border-[var(--ed-selection)] focus:ring-2 focus:ring-[var(--ed-focus-ring)] lg:text-[12.5px]";

const TEXTAREA_CLS = `${INPUT_CLS} min-h-[72px] resize-y leading-[1.45]`;

function newItemId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

/* -------------------------------------------------------------------------- */
/*  Sub-Editor: Social Links List (reused by Hero & Contact)                  */
/* -------------------------------------------------------------------------- */

function SocialLinksField({
  socials,
  onChange,
}: {
  socials: SocialLinkItem[];
  onChange: (next: SocialLinkItem[]) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
          Social links
        </span>
        <button
          type="button"
          onClick={() =>
            onChange([
              ...socials,
              { platform: "github", label: "GitHub", href: "https://github.com" },
            ])
          }
          className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)] hover:bg-[var(--ed-surface-hover)]"
        >
          <Plus className="h-3 w-3" aria-hidden="true" />
          <span>Add</span>
        </button>
      </div>

      <div className="space-y-2">
        {socials.map((item, idx) => (
          <div
            key={`${item.platform}-${idx}`}
            className="space-y-1.5 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2"
          >
            <div className="flex items-center gap-1.5">
              <select
                aria-label="Social platform"
                value={item.platform}
                onChange={(e) => {
                  const platform = e.target.value as VinitSocialPlatform;
                  const meta = SOCIAL_PLATFORMS.find((p) => p.value === platform);
                  const next = [...socials];
                  next[idx] = {
                    ...item,
                    platform,
                    label: meta?.label ?? platform,
                  };
                  onChange(next);
                }}
                className={`${INPUT_CLS} flex-1`}
              >
                {SOCIAL_PLATFORMS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => onChange(socials.filter((_, i) => i !== idx))}
                aria-label={`Remove ${item.label}`}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <input
              type="url"
              aria-label="Social URL"
              value={item.href}
              onChange={(e) => {
                const next = [...socials];
                next[idx] = { ...item, href: e.target.value };
                onChange(next);
              }}
              placeholder="https://…"
              className={INPUT_CLS}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Sub-Editor: Live GitHub / LeetCode Activity Sync                          */
/* -------------------------------------------------------------------------- */

function ActivityContentEditor({
  props,
  onPatch,
}: {
  props: SectionPropsMap["activity"];
  onPatch: (patch: Record<string, unknown>) => void;
}) {
  const [ghInput, setGhInput] = useState(props.githubUsername ?? "");
  const [lcInput, setLcInput] = useState(props.leetcodeUsername ?? "");
  const [syncing, setSyncing] = useState<"github" | "leetcode" | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const syncGitHub = async () => {
    const profile = ghInput.trim();
    if (!profile) {
      setFeedback("Enter a GitHub username to sync.");
      return;
    }
    setSyncing("github");
    setFeedback(null);
    try {
      const data = await fetchGitHubHeatmap(profile, true);
      onPatch({
        githubUsername: data.username,
        githubUrl: data.profile_url,
        githubTotal: data.total_contributions,
        githubWeeks: data.weeks,
        githubSyncedAt: data.fetched_at,
        yearLabel: data.year_label,
      });
      setFeedback(`Synced @${data.username} (${data.total_contributions} contributions).`);
    } catch {
      setFeedback("Unable to fetch GitHub activity. Check the username and try again.");
    } finally {
      setSyncing(null);
    }
  };

  const syncLeetCode = async () => {
    const profile = lcInput.trim();
    if (!profile) {
      setFeedback("Enter a LeetCode username to sync.");
      return;
    }
    setSyncing("leetcode");
    setFeedback(null);
    try {
      const data = await fetchLeetCodeHeatmap(profile, true);
      onPatch({
        leetcodeUsername: data.username,
        leetcodeUrl: data.profile_url,
        leetcodeTotal: data.total_contributions,
        leetcodeWeeks: data.weeks,
        leetcodeSyncedAt: data.fetched_at,
        yearLabel: data.year_label,
      });
      setFeedback(`Synced LeetCode @${data.username} (${data.total_contributions} submissions).`);
    } catch {
      setFeedback("Unable to fetch LeetCode activity. Check the username and try again.");
    } finally {
      setSyncing(null);
    }
  };

  return (
    <div className="space-y-3.5">
      <div>
        <FieldLabel htmlFor="v2-act-heading">Section heading</FieldLabel>
        <input
          id="v2-act-heading"
          type="text"
          value={props.heading ?? ""}
          onChange={(e) => onPatch({ heading: e.target.value })}
          className={INPUT_CLS}
        />
      </div>

      <div className="space-y-2 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2.5">
        <FieldLabel htmlFor="v2-act-gh">GitHub username</FieldLabel>
        <div className="flex gap-1.5">
          <input
            id="v2-act-gh"
            type="text"
            value={ghInput}
            onChange={(e) => setGhInput(e.target.value)}
            placeholder="octocat"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={`${INPUT_CLS} flex-1`}
          />
          <button
            type="button"
            disabled={syncing !== null}
            onClick={() => void syncGitHub()}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--ed-selection)] px-2.5 py-1.5 text-[11.5px] font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {syncing === "github" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Sync</span>
          </button>
        </div>
      </div>

      <div className="space-y-2 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2.5">
        <FieldLabel htmlFor="v2-act-lc">LeetCode username</FieldLabel>
        <div className="flex gap-1.5">
          <input
            id="v2-act-lc"
            type="text"
            value={lcInput}
            onChange={(e) => setLcInput(e.target.value)}
            placeholder="yourhandle"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={`${INPUT_CLS} flex-1`}
          />
          <button
            type="button"
            disabled={syncing !== null}
            onClick={() => void syncLeetCode()}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--ed-border-strong)] bg-[var(--ed-panel-bg)] px-2.5 py-1.5 text-[11.5px] font-semibold text-[var(--color-text-heading)] hover:bg-[var(--ed-surface-hover)] disabled:opacity-50"
          >
            {syncing === "leetcode" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Sync</span>
          </button>
        </div>
      </div>

      {feedback && (
        <p role="status" className="text-[11.5px] text-[var(--color-text-secondary)]">
          {feedback}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Per-Section Structured Content Editor Dispatcher                          */
/* -------------------------------------------------------------------------- */

function SectionContentEditor({
  section,
  onPatchProps,
}: {
  section: PortfolioSection;
  onPatchProps: (patch: Record<string, unknown>) => void;
}) {
  const def = SECTION_REGISTRY[section.type];
  const merged = {
    ...(def.defaultSampleProps() as unknown as Record<string, unknown>),
    ...(section.props ?? {}),
  };

  switch (section.type) {
    case "navigation": {
      const p = merged as unknown as SectionPropsMap["navigation"];
      const links: NavLinkItem[] = p.links ?? [];
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
              Navigation links
            </span>
            <button
              type="button"
              onClick={() =>
                onPatchProps({
                  links: [...links, { label: "New link", href: "#projects" }],
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
          {links.map((link, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2"
            >
              <input
                type="text"
                aria-label="Link label"
                value={link.label}
                onChange={(e) => {
                  const next = [...links];
                  next[idx] = { ...link, label: e.target.value };
                  onPatchProps({ links: next });
                }}
                placeholder="Label"
                className={`${INPUT_CLS} w-24`}
              />
              <input
                type="text"
                aria-label="Link target"
                value={link.href}
                onChange={(e) => {
                  const next = [...links];
                  next[idx] = { ...link, href: e.target.value };
                  onPatchProps({ links: next });
                }}
                placeholder="#projects"
                className={`${INPUT_CLS} flex-1`}
              />
              <button
                type="button"
                onClick={() =>
                  onPatchProps({ links: links.filter((_, i) => i !== idx) })
                }
                aria-label={`Remove ${link.label}`}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      );
    }

    case "header": {
      const p = merged as unknown as SectionPropsMap["header"];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-header-img">Cover image URL</FieldLabel>
            <input
              id="v2-header-img"
              type="url"
              value={p.imageUrl ?? ""}
              onChange={(e) => onPatchProps({ imageUrl: e.target.value })}
              placeholder="https://… (leave blank for ambient artwork)"
              className={INPUT_CLS}
            />
          </div>

          <div>
            <FieldLabel>Banner height</FieldLabel>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "sm", label: "Compact" },
                  { id: "md", label: "Standard" },
                  { id: "lg", label: "Tall" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={(p.height ?? "md") === opt.id}
                  onClick={() => onPatchProps({ height: opt.id })}
                  className={`rounded-lg border px-2 py-1.5 text-[11.5px] font-semibold transition-colors ${
                    (p.height ?? "md") === opt.id
                      ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                      : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="v2-header-alt">Alt description</FieldLabel>
            <input
              id="v2-header-alt"
              type="text"
              value={p.alt ?? ""}
              onChange={(e) => onPatchProps({ alt: e.target.value })}
              placeholder="Describe the cover artwork"
              className={INPUT_CLS}
            />
          </div>

          <div>
            <FieldLabel htmlFor="v2-header-caption">
              Caption (optional)
            </FieldLabel>
            <input
              id="v2-header-caption"
              type="text"
              value={p.caption ?? ""}
              onChange={(e) => onPatchProps({ caption: e.target.value })}
              placeholder="e.g. Kyoto, 2026"
              className={INPUT_CLS}
            />
          </div>
        </div>
      );
    }

    case "hero": {
      const p = merged as unknown as SectionPropsMap["hero"];
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldLabel htmlFor="v2-hero-greeting">Greeting</FieldLabel>
              <input
                id="v2-hero-greeting"
                type="text"
                value={p.greeting ?? ""}
                onChange={(e) => onPatchProps({ greeting: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="v2-hero-name">Name</FieldLabel>
              <input
                id="v2-hero-name"
                type="text"
                value={p.name ?? ""}
                onChange={(e) => onPatchProps({ name: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="v2-hero-headline">Headline / Role</FieldLabel>
            <input
              id="v2-hero-headline"
              type="text"
              value={p.headline ?? ""}
              onChange={(e) => onPatchProps({ headline: e.target.value })}
              className={INPUT_CLS}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldLabel htmlFor="v2-hero-location">Location</FieldLabel>
              <input
                id="v2-hero-location"
                type="text"
                value={p.location ?? ""}
                onChange={(e) => onPatchProps({ location: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="v2-hero-initials">Avatar initials</FieldLabel>
              <input
                id="v2-hero-initials"
                type="text"
                maxLength={3}
                value={p.avatarInitials ?? ""}
                onChange={(e) =>
                  onPatchProps({ avatarInitials: e.target.value.toUpperCase() })
                }
                className={INPUT_CLS}
              />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="v2-hero-avatar">Avatar image URL</FieldLabel>
            <input
              id="v2-hero-avatar"
              type="url"
              value={p.avatarUrl ?? ""}
              onChange={(e) => onPatchProps({ avatarUrl: e.target.value })}
              placeholder="https://…"
              className={INPUT_CLS}
            />
          </div>

          <div>
            <FieldLabel htmlFor="v2-hero-bio">
              Bio paragraphs (one per line)
            </FieldLabel>
            <textarea
              id="v2-hero-bio"
              value={(p.bio ?? []).join("\n")}
              onChange={(e) =>
                onPatchProps({
                  bio: e.target.value.split("\n").filter((l) => l.trim().length > 0),
                })
              }
              className={TEXTAREA_CLS}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <FieldLabel htmlFor="v2-hero-cta">CTA label</FieldLabel>
              <input
                id="v2-hero-cta"
                type="text"
                value={p.ctaLabel ?? ""}
                onChange={(e) => onPatchProps({ ctaLabel: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
            <div>
              <FieldLabel htmlFor="v2-hero-href">CTA link</FieldLabel>
              <input
                id="v2-hero-href"
                type="text"
                value={p.ctaHref ?? ""}
                onChange={(e) => onPatchProps({ ctaHref: e.target.value })}
                className={INPUT_CLS}
              />
            </div>
          </div>

          <SocialLinksField
            socials={p.socials ?? []}
            onChange={(socials) => onPatchProps({ socials })}
          />
        </div>
      );
    }

    case "about": {
      const p = merged as unknown as SectionPropsMap["about"];
      const facts = p.facts ?? [];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-about-heading">Heading</FieldLabel>
            <input
              id="v2-about-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="v2-about-paras">
              Paragraphs (one per line)
            </FieldLabel>
            <textarea
              id="v2-about-paras"
              value={(p.paragraphs ?? []).join("\n")}
              onChange={(e) =>
                onPatchProps({
                  paragraphs: e.target.value.split("\n").filter(Boolean),
                })
              }
              className={TEXTAREA_CLS}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
                Quick facts
              </span>
              <button
                type="button"
                onClick={() =>
                  onPatchProps({
                    facts: [...facts, { label: "Focus", value: "Full-stack" }],
                  })
                }
                className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)]"
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
            {facts.map((fact, idx) => (
              <div key={idx} className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label="Fact label"
                  value={fact.label}
                  onChange={(e) => {
                    const next = [...facts];
                    next[idx] = { ...fact, label: e.target.value };
                    onPatchProps({ facts: next });
                  }}
                  className={`${INPUT_CLS} w-24`}
                />
                <input
                  type="text"
                  aria-label="Fact value"
                  value={fact.value}
                  onChange={(e) => {
                    const next = [...facts];
                    next[idx] = { ...fact, value: e.target.value };
                    onPatchProps({ facts: next });
                  }}
                  className={`${INPUT_CLS} flex-1`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onPatchProps({ facts: facts.filter((_, i) => i !== idx) })
                  }
                  aria-label={`Remove ${fact.label}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    }

    case "experience": {
      const p = merged as unknown as SectionPropsMap["experience"];
      const items: ExperienceItem[] = p.items ?? [];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-exp-heading">Heading</FieldLabel>
            <input
              id="v2-exp-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
              Roles ({items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onPatchProps({
                  items: [
                    ...items,
                    {
                      id: newItemId("exp"),
                      company: "New Company",
                      role: "Software Engineer",
                      period: "2026 – Present",
                      bullets: ["Shipped core product features."],
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add role</span>
            </button>
          </div>
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="space-y-2 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[11.5px] font-semibold text-[var(--color-text-heading)]">
                  {item.company || "Role"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onPatchProps({ items: items.filter((x) => x.id !== item.id) })
                  }
                  aria-label={`Remove ${item.company}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                type="text"
                aria-label="Company"
                value={item.company}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, company: e.target.value };
                  onPatchProps({ items: next });
                }}
                placeholder="Company"
                className={INPUT_CLS}
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  aria-label="Role title"
                  value={item.role}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, role: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="Role"
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  aria-label="Period"
                  value={item.period}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, period: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="Jun 2025 – Present"
                  className={INPUT_CLS}
                />
              </div>
              <textarea
                aria-label="Bullets (one per line)"
                value={(item.bullets ?? []).join("\n")}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = {
                    ...item,
                    bullets: e.target.value.split("\n").filter(Boolean),
                  };
                  onPatchProps({ items: next });
                }}
                placeholder="Key accomplishments (one per line)"
                className={TEXTAREA_CLS}
              />
            </div>
          ))}
        </div>
      );
    }

    case "projects": {
      const p = merged as unknown as SectionPropsMap["projects"];
      const items: ProjectItem[] = p.items ?? [];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-proj-heading">Heading</FieldLabel>
            <input
              id="v2-proj-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
              Projects ({items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onPatchProps({
                  items: [
                    ...items,
                    {
                      id: newItemId("proj"),
                      title: "New Project",
                      description: "Short summary of what you built.",
                      year: "2026",
                      stack: ["TypeScript", "Next.js"],
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add project</span>
            </button>
          </div>
          {items.map((proj, idx) => (
            <div
              key={proj.id}
              className="space-y-2 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-[11.5px] font-semibold text-[var(--color-text-heading)]">
                  {proj.title || "Project"}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onPatchProps({ items: items.filter((x) => x.id !== proj.id) })
                  }
                  aria-label={`Remove ${proj.title}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-[minmax(0,1fr)_72px] gap-1.5">
                <input
                  type="text"
                  aria-label="Project title"
                  value={proj.title}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...proj, title: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="Title"
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  aria-label="Year"
                  value={proj.year ?? ""}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...proj, year: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="2026"
                  className={INPUT_CLS}
                />
              </div>
              <textarea
                aria-label="Description"
                value={proj.description}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...proj, description: e.target.value };
                  onPatchProps({ items: next });
                }}
                placeholder="Description"
                className={TEXTAREA_CLS}
              />
              <input
                type="text"
                aria-label="Tech stack (comma separated)"
                value={(proj.stack ?? []).join(", ")}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = {
                    ...proj,
                    stack: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  onPatchProps({ items: next });
                }}
                placeholder="TypeScript, Next.js, Postgres"
                className={INPUT_CLS}
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="url"
                  aria-label="Live URL"
                  value={proj.liveHref ?? ""}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...proj, liveHref: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="Live URL"
                  className={INPUT_CLS}
                />
                <input
                  type="url"
                  aria-label="Repository URL"
                  value={proj.repoHref ?? ""}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...proj, repoHref: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="Repo URL"
                  className={INPUT_CLS}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    case "oss": {
      const p = merged as unknown as SectionPropsMap["oss"];
      const items: OssItem[] = p.items ?? [];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-oss-heading">Heading</FieldLabel>
            <input
              id="v2-oss-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
              Contributions ({items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onPatchProps({
                  items: [
                    ...items,
                    {
                      id: newItemId("oss"),
                      repo: "org/repo",
                      prNumber: "#123",
                      title: "Fix edge case in parser",
                      status: "merged",
                      href: "https://github.com",
                      language: "TypeScript",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add PR</span>
            </button>
          </div>
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="space-y-1.5 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2.5"
            >
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label="Repository"
                  value={item.repo}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, repo: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="org/repo"
                  className={`${INPUT_CLS} flex-1`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onPatchProps({ items: items.filter((x) => x.id !== item.id) })
                  }
                  aria-label={`Remove ${item.repo}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  aria-label="PR number"
                  value={item.prNumber ?? ""}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, prNumber: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="#1024"
                  className={INPUT_CLS}
                />
                <select
                  aria-label="PR status"
                  value={item.status}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = {
                      ...item,
                      status: e.target.value as OssItem["status"],
                    };
                    onPatchProps({ items: next });
                  }}
                  className={INPUT_CLS}
                >
                  <option value="merged">Merged</option>
                  <option value="open">Open</option>
                  <option value="maintainer">Maintainer</option>
                </select>
              </div>
              <input
                type="text"
                aria-label="Summary"
                value={item.title ?? ""}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, title: e.target.value };
                  onPatchProps({ items: next });
                }}
                placeholder="PR title"
                className={INPUT_CLS}
              />
              <input
                type="url"
                aria-label="PR link"
                value={item.href}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...item, href: e.target.value };
                  onPatchProps({ items: next });
                }}
                placeholder="https://github.com/…"
                className={INPUT_CLS}
              />
            </div>
          ))}
        </div>
      );
    }

    case "activity": {
      const p = merged as unknown as SectionPropsMap["activity"];
      return <ActivityContentEditor props={p} onPatch={onPatchProps} />;
    }

    case "skills": {
      const p = merged as unknown as SectionPropsMap["skills"];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-skills-heading">Heading</FieldLabel>
            <input
              id="v2-skills-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="v2-skills-list">
              Skills (comma separated)
            </FieldLabel>
            <textarea
              id="v2-skills-list"
              value={(p.items ?? []).join(", ")}
              onChange={(e) =>
                onPatchProps({
                  items: e.target.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
              className={TEXTAREA_CLS}
            />
          </div>
        </div>
      );
    }

    case "blogs": {
      const p = merged as unknown as SectionPropsMap["blogs"];
      const items: BlogItem[] = p.items ?? [];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-blogs-heading">Heading</FieldLabel>
            <input
              id="v2-blogs-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
              Posts ({items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onPatchProps({
                  items: [
                    ...items,
                    {
                      id: newItemId("blog"),
                      title: "New Engineering Note",
                      description: "Brief summary of the post.",
                      readTime: "4 min read",
                      href: "https://example.com",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add post</span>
            </button>
          </div>
          {items.map((post, idx) => (
            <div
              key={post.id}
              className="space-y-1.5 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2.5"
            >
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label="Post title"
                  value={post.title}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...post, title: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  className={`${INPUT_CLS} flex-1`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onPatchProps({ items: items.filter((x) => x.id !== post.id) })
                  }
                  aria-label={`Remove ${post.title}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  aria-label="Read time"
                  value={post.readTime}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...post, readTime: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="5 min read"
                  className={INPUT_CLS}
                />
                <input
                  type="url"
                  aria-label="Post URL"
                  value={post.href}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...post, href: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="https://…"
                  className={INPUT_CLS}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    case "achievements": {
      const p = merged as unknown as SectionPropsMap["achievements"];
      const items: AchievementItem[] = p.items ?? [];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-ach-heading">Heading</FieldLabel>
            <input
              id="v2-ach-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
              Awards ({items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onPatchProps({
                  items: [
                    ...items,
                    {
                      id: newItemId("ach"),
                      award: "Winner",
                      title: "Hackathon Track Award",
                      year: "2026",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
          {items.map((ach, idx) => (
            <div
              key={ach.id}
              className="space-y-1.5 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2.5"
            >
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label="Award badge"
                  value={ach.award}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...ach, award: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="1st Place"
                  className={`${INPUT_CLS} w-24`}
                />
                <input
                  type="text"
                  aria-label="Year"
                  value={ach.year}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...ach, year: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="2026"
                  className={`${INPUT_CLS} flex-1`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onPatchProps({ items: items.filter((x) => x.id !== ach.id) })
                  }
                  aria-label={`Remove ${ach.title}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                type="text"
                aria-label="Award title"
                value={ach.title}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...ach, title: e.target.value };
                  onPatchProps({ items: next });
                }}
                placeholder="Event or recognition"
                className={INPUT_CLS}
              />
            </div>
          ))}
        </div>
      );
    }

    case "education": {
      const p = merged as unknown as SectionPropsMap["education"];
      const items: EducationItem[] = p.items ?? [];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-edu-heading">Heading</FieldLabel>
            <input
              id="v2-edu-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[var(--color-text-secondary)]">
              Schools ({items.length})
            </span>
            <button
              type="button"
              onClick={() =>
                onPatchProps({
                  items: [
                    ...items,
                    {
                      id: newItemId("edu"),
                      institution: "University Name",
                      degree: "B.S. in Computer Science",
                      period: "2022 – 2026",
                    },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-md border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-heading)]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add</span>
            </button>
          </div>
          {items.map((edu, idx) => (
            <div
              key={edu.id}
              className="space-y-1.5 rounded-lg border border-[var(--ed-border)] bg-[var(--ed-surface)]/70 p-2.5"
            >
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label="Institution"
                  value={edu.institution}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...edu, institution: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  className={`${INPUT_CLS} flex-1`}
                />
                <button
                  type="button"
                  onClick={() =>
                    onPatchProps({ items: items.filter((x) => x.id !== edu.id) })
                  }
                  aria-label={`Remove ${edu.institution}`}
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-error-tint)] hover:text-[var(--color-error-text)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                type="text"
                aria-label="Degree"
                value={edu.degree}
                onChange={(e) => {
                  const next = [...items];
                  next[idx] = { ...edu, degree: e.target.value };
                  onPatchProps({ items: next });
                }}
                className={INPUT_CLS}
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  aria-label="Period"
                  value={edu.period}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...edu, period: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="2022 – 2026"
                  className={INPUT_CLS}
                />
                <input
                  type="text"
                  aria-label="Grade or GPA"
                  value={edu.grade ?? ""}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...edu, grade: e.target.value };
                    onPatchProps({ items: next });
                  }}
                  placeholder="CGPA 9.1"
                  className={INPUT_CLS}
                />
              </div>
            </div>
          ))}
        </div>
      );
    }

    case "contact": {
      const p = merged as unknown as SectionPropsMap["contact"];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-contact-heading">Heading</FieldLabel>
            <input
              id="v2-contact-heading"
              type="text"
              value={p.heading ?? ""}
              onChange={(e) => onPatchProps({ heading: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="v2-contact-body">Message</FieldLabel>
            <textarea
              id="v2-contact-body"
              value={p.body ?? ""}
              onChange={(e) => onPatchProps({ body: e.target.value })}
              className={TEXTAREA_CLS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="v2-contact-email">Email</FieldLabel>
            <input
              id="v2-contact-email"
              type="email"
              value={p.email ?? ""}
              onChange={(e) => onPatchProps({ email: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="v2-contact-avail">Availability note</FieldLabel>
            <input
              id="v2-contact-avail"
              type="text"
              value={p.availability ?? ""}
              onChange={(e) => onPatchProps({ availability: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <SocialLinksField
            socials={p.socials ?? []}
            onChange={(socials) => onPatchProps({ socials })}
          />
        </div>
      );
    }

    case "footer": {
      const p = merged as unknown as SectionPropsMap["footer"];
      return (
        <div className="space-y-3">
          <div>
            <FieldLabel htmlFor="v2-footer-left">Left text</FieldLabel>
            <input
              id="v2-footer-left"
              type="text"
              value={p.leftText ?? ""}
              onChange={(e) => onPatchProps({ leftText: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <FieldLabel htmlFor="v2-footer-right">Right text</FieldLabel>
            <input
              id="v2-footer-right"
              type="text"
              value={p.rightText ?? ""}
              onChange={(e) => onPatchProps({ rightText: e.target.value })}
              className={INPUT_CLS}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-[12px] text-[var(--color-text-secondary)]">
            <input
              type="checkbox"
              checked={p.showBuiltWith !== false}
              onChange={(e) =>
                onPatchProps({ showBuiltWith: e.target.checked })
              }
              className="accent-[var(--ed-selection)]"
            />
            <span>Show Built with Bragpage credit</span>
          </label>
        </div>
      );
    }
  }
}

/* -------------------------------------------------------------------------- */
/*  Main Context-Aware Right Inspector Panel                                  */
/* -------------------------------------------------------------------------- */

export interface StudioInspectorPanelProps {
  document: PortfolioDocument;
  selectedSection: PortfolioSection | null;
  onFillSlot: (sectionId: string, variantId: string) => void;
  onSwapVariant: (sectionId: string, variantId: string) => void;
  onClearSlot: (sectionId: string) => void;
  onToggleVisible: (sectionId: string) => void;
  onRemoveSection: (sectionId: string) => void;
  onPatchSectionProps: (
    sectionId: string,
    patch: Record<string, unknown>
  ) => void;
  onUpdateLayout: (patch: Partial<PortfolioLayout>) => void;
  onUpdateTheme: (patch: Partial<PortfolioTheme>) => void;
  onUpdateMeta: (patch: Partial<PortfolioMeta>) => void;
  onCloseMobile?: () => void;
}

export function StudioInspectorPanel({
  document,
  selectedSection,
  onFillSlot,
  onSwapVariant,
  onClearSlot,
  onToggleVisible,
  onRemoveSection,
  onPatchSectionProps,
  onUpdateLayout,
  onUpdateTheme,
  onUpdateMeta,
  onCloseMobile,
}: StudioInspectorPanelProps) {
  const layout = normalizePortfolioLayout(document.layout);
  const def = selectedSection ? SECTION_REGISTRY[selectedSection.type] : null;
  const empty = selectedSection ? isEmptySlot(selectedSection) : false;

  return (
    <aside
      aria-label="Inspector"
      className="flex h-full w-full flex-col border-s border-[var(--ed-border)] bg-[var(--ed-panel-bg)] text-[var(--color-text-primary)]"
    >
      {/* Header */}
      <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-[var(--ed-border)] px-3">
        <div className="flex min-w-0 items-center gap-1.5">
          {selectedSection ? (
            <SlidersHorizontal
              className="h-3.5 w-3.5 shrink-0 text-[var(--ed-selection)]"
              aria-hidden="true"
            />
          ) : (
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-[var(--ed-selection)]"
              aria-hidden="true"
            />
          )}
          <span className="truncate text-[12px] font-semibold text-[var(--color-text-heading)]">
            {def ? def.label : "Page shell & theme"}
          </span>
        </div>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close inspector"
            className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Scrollable Inspector Body */}
      <div className="bp-scroll flex-1 space-y-5 overflow-y-auto overscroll-contain p-3.5">
        {/* STATE A: Page Shell & Theme Controls */}
        {!selectedSection && (
          <>
            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                Column width
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {COLUMN_WIDTH_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={layout.columnWidth === opt.id}
                    onClick={() => onUpdateLayout({ columnWidth: opt.id })}
                    className={`rounded-lg border px-2 py-1.5 text-[11.5px] font-semibold transition-colors ${
                      layout.columnWidth === opt.id
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                        : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
                    }`}
                  >
                    {opt.px}px
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                Column frame
              </h3>
              <div className="space-y-1.5">
                {FRAME_STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={layout.frameStyle === opt.id}
                    onClick={() => onUpdateLayout({ frameStyle: opt.id })}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-start transition-colors ${
                      layout.frameStyle === opt.id
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)]"
                        : "border-[var(--ed-border)] bg-[var(--ed-surface)] hover:border-[var(--ed-border-strong)]"
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block text-[12px] font-semibold text-[var(--color-text-heading)]">
                        {opt.label}
                      </span>
                      <span className="block text-[11px] text-[var(--color-text-muted)]">
                        {opt.description}
                      </span>
                    </span>
                    {layout.frameStyle === opt.id && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[var(--ed-selection)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                Section dividers
              </h3>
              <div className="grid grid-cols-3 gap-1.5">
                {DIVIDER_STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={layout.dividerStyle === opt.id}
                    onClick={() => onUpdateLayout({ dividerStyle: opt.id })}
                    className={`rounded-lg border px-2 py-1.5 text-[11.5px] font-semibold transition-colors ${
                      layout.dividerStyle === opt.id
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                        : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-heading)]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                Margin backdrop
              </h3>
              <div className="grid grid-cols-2 gap-1.5">
                {BACKDROP_STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={layout.backdropStyle === opt.id}
                    onClick={() => onUpdateLayout({ backdropStyle: opt.id })}
                    className={`rounded-lg border px-2.5 py-2 text-start transition-colors ${
                      layout.backdropStyle === opt.id
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                        : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)] hover:border-[var(--ed-border-strong)]"
                    }`}
                  >
                    <span className="block text-[11.5px] font-semibold text-[var(--color-text-heading)]">
                      {opt.label}
                    </span>
                    <span className="block truncate text-[10.5px] text-[var(--color-text-muted)]">
                      {opt.description}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <hr className="border-[var(--ed-border)]" />

            <section className="space-y-3">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                Theme & typography
              </h3>

              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  aria-pressed={document.theme.mode === "dark"}
                  onClick={() => onUpdateTheme({ mode: "dark" })}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold ${
                    document.theme.mode === "dark"
                      ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                      : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)]"
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Dark</span>
                </button>
                <button
                  type="button"
                  aria-pressed={document.theme.mode === "light"}
                  onClick={() => onUpdateTheme({ mode: "light" })}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[12px] font-semibold ${
                    document.theme.mode === "light"
                      ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                      : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)]"
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Light</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Accent color">
                {ACCENT_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={`Set ${swatch.name} accent`}
                    aria-pressed={document.theme.accentColor === swatch.hex}
                    onClick={() => onUpdateTheme({ accentColor: swatch.hex })}
                    style={{ backgroundColor: swatch.hex }}
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
                      document.theme.accentColor === swatch.hex
                        ? "ring-2 ring-[var(--color-text-heading)] ring-offset-2 ring-offset-[var(--ed-panel-bg)]"
                        : ""
                    }`}
                  >
                    {document.theme.accentColor === swatch.hex && (
                      <Check className="h-3 w-3 text-white" strokeWidth={2.5} aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {FONT_OPTIONS.map((font) => (
                  <button
                    key={font.id}
                    type="button"
                    aria-pressed={document.theme.fontFamily === font.id}
                    onClick={() => onUpdateTheme({ fontFamily: font.id })}
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold ${
                      document.theme.fontFamily === font.id
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                        : "border-[var(--ed-border)] bg-[var(--ed-surface)] text-[var(--color-text-secondary)]"
                    }`}
                  >
                    {font.label}
                  </button>
                ))}
              </div>

              <div>
                <FieldLabel htmlFor="v2-meta-desc">Page description</FieldLabel>
                <textarea
                  id="v2-meta-desc"
                  value={document.meta.description ?? ""}
                  onChange={(e) =>
                    onUpdateMeta({ description: e.target.value })
                  }
                  placeholder="Short SEO summary for link previews"
                  className={TEXTAREA_CLS}
                />
              </div>
            </section>
          </>
        )}

        {/* STATE B: Empty Slot Selected -> Click-to-Fill Variant Gallery */}
        {selectedSection && def && empty && (
          <div className="space-y-4">
            <div className="rounded-lg border border-dashed border-[var(--ed-border-strong)] bg-[var(--ed-surface)]/70 p-3">
              <p className="text-[12.5px] font-semibold text-[var(--color-text-heading)]">
                Empty {def.label} slot
              </p>
              <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[var(--color-text-muted)]">
                Choose a layout variant below to snap into this slot. Sample
                content loads automatically so you can edit right away.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                Available variants ({def.variants.length})
              </h3>
              {def.variants.map((variant) => (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => onFillSlot(selectedSection.id, variant.id)}
                  className="flex w-full items-start justify-between gap-2 rounded-xl border border-[var(--ed-border)] bg-[var(--ed-surface)] p-3 text-start transition-colors hover:border-[var(--ed-selection)] hover:bg-[var(--ed-selection-tint)]/45"
                >
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold text-[var(--color-text-heading)]">
                      {variant.label}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] leading-[1.4] text-[var(--color-text-muted)]">
                      {variant.description}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-md bg-[var(--ed-selection)] px-2 py-0.5 text-[11px] font-semibold text-white">
                    Fill
                  </span>
                </button>
              ))}
            </div>

            <div className="border-t border-[var(--ed-border)] pt-3">
              <button
                type="button"
                onClick={() => onRemoveSection(selectedSection.id)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--color-error-border)]/35 bg-[var(--color-error-tint)] px-3 py-1.5 text-[12px] font-semibold text-[var(--color-error-text)]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove empty slot</span>
              </button>
            </div>
          </div>
        )}

        {/* STATE C: Filled Section Selected -> Lossless Swap + Content Editor */}
        {selectedSection && def && !empty && (
          <div className="space-y-4">
            {/* Lossless Variant Swapper */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                  Layout variant
                </h3>
                <span className="font-mono text-[10px] text-[var(--color-text-muted)]">
                  Data preserved
                </span>
              </div>

              <div className="space-y-1.5">
                {def.variants.map((variant) => {
                  const active = selectedSection.variant === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        onSwapVariant(selectedSection.id, variant.id)
                      }
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-start transition-colors ${
                        active
                          ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)]"
                          : "border-[var(--ed-border)] bg-[var(--ed-surface)] hover:border-[var(--ed-border-strong)]"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[12px] font-semibold text-[var(--color-text-heading)]">
                          {variant.label}
                        </span>
                        <span className="block truncate text-[10.5px] text-[var(--color-text-muted)]">
                          {variant.description}
                        </span>
                      </span>
                      {active && (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[var(--ed-selection)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <hr className="border-[var(--ed-border)]" />

            {/* Structured Content Fields */}
            <section className="space-y-2">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]">
                Content
              </h3>
              <SectionContentEditor
                section={selectedSection}
                onPatchProps={(patch) =>
                  onPatchSectionProps(selectedSection.id, patch)
                }
              />
            </section>

            <hr className="border-[var(--ed-border)]" />

            {/* Section Actions */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => onToggleVisible(selectedSection.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2.5 py-1.5 text-[11.5px] font-semibold text-[var(--color-text-heading)] hover:bg-[var(--ed-surface-hover)]"
              >
                {selectedSection.visible ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Show</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onClearSlot(selectedSection.id)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--ed-border-strong)] bg-[var(--ed-surface)] px-2.5 py-1.5 text-[11.5px] font-semibold text-[var(--color-text-heading)] hover:bg-[var(--ed-surface-hover)]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Empty slot</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onRemoveSection(selectedSection.id)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--color-error-border)]/35 bg-[var(--color-error-tint)] px-3 py-1.5 text-[12px] font-semibold text-[var(--color-error-text)]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Remove section</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
