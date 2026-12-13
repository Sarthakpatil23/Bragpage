"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  ImagePlus,
  Link2,
  Loader2,
  Mail,
  Moon,
  Plus,
  Send,
  Star,
  Sun,
  Tag,
  X,
} from "lucide-react";
import {
  ActivityDayCell,
  VinitAchievement,
  VinitBlog,
  VinitProject,
  VinitTemplateData,
} from "@/templates/vinit-developer";
import {
  GitHubIcon,
  LeetCodeIcon,
  LinkedInIcon,
  SocialPlatformIcon,
  XIcon,
} from "./brand-icons";
import type { VinitCanvasEditorBridge } from "./editor-bridge";
import { InlineText } from "./inline-text";
import { SafeRichHtml } from "./safe-html";
import { TechStackIcon, searchTechCatalog } from "./tech-icons";

export interface VinitPalette {
  bg: string;
  surface: string;
  border: string;
  ink: string;
  inkMuted: string;
  inkFaint: string;
  heat: [string, string, string, string, string];
  isDark: boolean;
}

export function getVinitPalette(mode: "dark" | "light"): VinitPalette {
  if (mode === "light") {
    return {
      bg: "#fcfcfb",
      surface: "#ffffff",
      border: "#e8e8e8",
      ink: "#0a0a0a",
      inkMuted: "#6f6f6f",
      inkFaint: "#b5b5b5",
      heat: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"],
      isDark: false,
    };
  }
  return {
    bg: "#0a0a0a",
    surface: "#111113",
    border: "#262626",
    ink: "#f5f5f5",
    inkMuted: "#8a8a8a",
    inkFaint: "#424242",
    heat: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"],
    isDark: true,
  };
}

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href.trim());
}

function inferArticleLinkLabel(href: string): string {
  try {
    const host = new URL(href).hostname.replace(/^www\./, "").toLowerCase();
    if (host.includes("medium.com")) return "Read on Medium";
    if (host.includes("dev.to")) return "Read on Dev.to";
    if (host.includes("substack.com")) return "Read on Substack";
    if (host.includes("hashnode.")) return "Read on Hashnode";
    if (host.includes("github.com")) return "View on GitHub";
    return "Read article";
  } catch {
    return "Read article";
  }
}

const editRingCls =
  "rounded-md transition-colors duration-150 hover:ring-1 hover:ring-[var(--ed-selection,#6366f1)]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ed-selection,#6366f1)]";

export function VinitNavbarSection({
  navLinks,
  palette,
  editable = false,
  editorBridge,
  onChangeNavLinks,
  onToggleMode,
}: {
  navLinks: VinitTemplateData["navLinks"];
  palette: VinitPalette;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
  onChangeNavLinks?: (next: VinitTemplateData["navLinks"]) => void;
  onToggleMode?: () => void;
}) {
  const handleAddNav = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const anchor = e.currentTarget;
    const nextIndex = navLinks.length;
    const newLink = { label: "Link", href: "#about" };
    onChangeNavLinks?.([...navLinks, newLink]);
    requestAnimationFrame(() => {
      editorBridge?.onEditLink?.(
        { kind: "nav", index: nextIndex, label: newLink.label, href: newLink.href },
        anchor
      );
    });
  };

  return (
    <header className="flex w-full items-center justify-between pt-8 pb-12 @[640px]:pb-14">
      <nav
        aria-label="Portfolio navigation"
        className="flex flex-wrap items-center gap-4 text-[14px] @[640px]:gap-6"
      >
        {navLinks.map((item, idx) =>
          editable && editorBridge?.onEditLink ? (
            <button
              key={`${item.label}-${idx}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                editorBridge.onEditLink?.(
                  { kind: "nav", index: idx, label: item.label, href: item.href },
                  e.currentTarget
                );
              }}
              title={`Edit "${item.label}" link`}
              style={{ color: idx === 0 ? palette.ink : palette.inkMuted }}
              className={`-mx-1.5 cursor-pointer px-1.5 py-0.5 whitespace-nowrap ${editRingCls} ${
                idx === 0 ? "font-medium" : "font-normal opacity-85 hover:opacity-100"
              }`}
            >
              {item.label || "Untitled"}
            </button>
          ) : (
            <a
              key={`${item.label}-${idx}`}
              href={item.href || "#top"}
              target={isExternalHref(item.href) ? "_blank" : undefined}
              rel={isExternalHref(item.href) ? "noopener noreferrer" : undefined}
              onClick={(e) => {
                if (!isExternalHref(item.href)) e.preventDefault();
              }}
              style={{ color: idx === 0 ? palette.ink : palette.inkMuted }}
              className={`whitespace-nowrap transition-opacity hover:opacity-100 ${
                idx === 0 ? "font-medium" : "font-normal opacity-85"
              }`}
            >
              {item.label}
            </a>
          )
        )}

        {editable && editorBridge?.onEditLink && (
          <button
            type="button"
            onClick={handleAddNav}
            aria-label="Add navigation link"
            title="Add navigation link"
            style={{
              borderColor: palette.border,
              color: palette.inkMuted,
            }}
            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-dashed opacity-65 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ed-selection,#6366f1)]"
          >
            <Plus className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </nav>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleMode?.();
        }}
        aria-label="Toggle portfolio preview theme"
        style={{ color: palette.inkMuted }}
        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ed-selection,#6366f1)]"
      >
        {palette.isDark ? (
          <Sun className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        ) : (
          <Moon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>
    </header>
  );
}

export function VinitHeroSection({
  hero,
  palette,
  editable = false,
  editorBridge,
  onChangeHero,
  renderBio,
}: {
  hero: VinitTemplateData["hero"];
  palette: VinitPalette;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
  onChangeHero?: (patch: Partial<VinitTemplateData["hero"]>) => void;
  renderBio?: (bioHtml: string, style: React.CSSProperties) => React.ReactNode;
}) {
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);
  const avatarLoadFailed = Boolean(
    hero.avatarUrl && failedAvatarUrl === hero.avatarUrl
  );
  const showAvatarImage = Boolean(hero.avatarUrl && !avatarLoadFailed);

  const bioStyle: React.CSSProperties = {
    color: palette.inkMuted,
    ["--vp-ink" as string]: palette.ink,
    ["--vp-ink-muted" as string]: palette.inkMuted,
    ["--vp-ink-faint" as string]: palette.inkFaint,
    ["--vp-border" as string]: palette.border,
    ["--vp-code-bg" as string]: palette.isDark
      ? "rgba(255,255,255,0.08)"
      : "rgba(0,0,0,0.06)",
  };

  const avatarSurfaceStyle: React.CSSProperties = {
    borderColor: palette.border,
    background: palette.isDark
      ? "linear-gradient(135deg, #27272a 0%, #18181b 100%)"
      : "linear-gradient(135deg, #f4f4f5 0%, #e4e4e7 100%)",
  };

  const avatarContent = showAvatarImage ? (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={hero.avatarUrl}
      alt={hero.fullName || "Profile avatar"}
      onError={() => setFailedAvatarUrl(hero.avatarUrl ?? null)}
      className="h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
    />
  ) : (
    <span
      style={{ color: palette.ink }}
      className="font-mono text-[18px] font-semibold uppercase tracking-tight @[640px]:text-[21px]"
    >
      {hero.avatarInitials || "BP"}
    </span>
  );

  return (
    <section className="flex w-full flex-col pt-4 pb-4">
      <div className="relative">
        <svg
          viewBox="0 0 90 56"
          aria-hidden="true"
          style={{ color: palette.inkFaint }}
          className="pointer-events-none absolute -left-24 top-1/2 hidden w-[84px] -translate-y-[calc(50%+8px)] select-none @[900px]:block"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 9c18-6 30 5 25 17-4 10-19 10-17 0 2-11 22-8 36 2 8 6 16 10 26 11" />
          <path d="M74 32c2 3 4 5 8 7-4 2-6 4-8 8" />
        </svg>

        <h1
          style={{ color: palette.ink }}
          className="flex flex-wrap items-center gap-x-3 text-[36px] font-semibold leading-[1.2] tracking-[-0.03em] @[640px]:gap-x-4 @[640px]:text-[48px] @[768px]:text-[54px]"
        >
          <InlineText
            value={hero.greeting}
            editable={editable}
            onChange={(greeting) => onChangeHero?.({ greeting })}
            placeholder="Hey, I'm"
          />

          {/* Tilted squircle avatar badge — directly clickable in Edit mode to upload or link photo */}
          <span className="my-1 inline-flex items-center align-middle">
            {editable && editorBridge?.onEditImage ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  editorBridge.onEditImage?.(
                    {
                      kind: "hero-avatar",
                      url: hero.avatarUrl,
                      initials: hero.avatarInitials,
                    },
                    e.currentTarget
                  );
                }}
                aria-label="Change profile image"
                title="Click to upload or link profile photo"
                style={avatarSurfaceStyle}
                className="group/avatar relative inline-flex h-14 w-14 -rotate-6 cursor-pointer items-center justify-center overflow-hidden rounded-[18px] border transition-transform duration-200 ease-out hover:rotate-0 focus-visible:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ed-selection,#6366f1)] @[640px]:h-16 @[640px]:w-16 @[768px]:h-[72px] @[768px]:w-[72px]"
              >
                {avatarContent}
                <span
                  className={`absolute inset-0 flex flex-col items-center justify-center gap-0.5 bg-black/55 text-white transition-opacity duration-150 ${
                    avatarLoadFailed
                      ? "opacity-100"
                      : "opacity-0 group-hover/avatar:opacity-100 group-focus-visible/avatar:opacity-100"
                  }`}
                >
                  <Camera className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                  <span className="font-sans text-[9.5px] font-medium tracking-normal">
                    {avatarLoadFailed ? "Fix photo" : "Change"}
                  </span>
                </span>
              </button>
            ) : (
              <span
                style={avatarSurfaceStyle}
                className="relative inline-flex h-14 w-14 -rotate-6 items-center justify-center overflow-hidden rounded-[18px] border transition-transform duration-300 ease-out hover:rotate-0 @[640px]:h-16 @[640px]:w-16 @[768px]:h-[72px] @[768px]:w-[72px]"
              >
                {avatarContent}
              </span>
            )}
          </span>

          <InlineText
            value={hero.firstName}
            editable={editable}
            onChange={(firstName) =>
              onChangeHero?.({ firstName, fullName: firstName })
            }
            placeholder="Your name"
          />
        </h1>
      </div>

      {/* About Rich Text Bio (Tiptap in Edit mode, SafeRichHtml in Preview/Export) */}
      <div className="mt-8 text-[15px] leading-[1.7] @[640px]:text-[16px]">
        {editable && renderBio ? (
          renderBio(hero.bioHtml, bioStyle)
        ) : (
          <SafeRichHtml
            html={hero.bioHtml}
            style={bioStyle}
            className="vp-richtext"
          />
        )}
      </div>

      {/* Social Links Row */}
      <div className="mt-8 flex flex-wrap items-center gap-3.5 @[640px]:gap-4">
        {hero.socials.map((item, idx) => {
          const isEmpty = !item.href.trim();
          return editable && editorBridge?.onEditLink ? (
            <button
              key={`${item.platform}-${idx}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                editorBridge.onEditLink?.(
                  {
                    kind: "hero-social",
                    index: idx,
                    platform: item.platform,
                    label: item.label,
                    href: item.href,
                  },
                  e.currentTarget
                );
              }}
              aria-label={`Edit ${item.label} link`}
              title={isEmpty ? `Add ${item.label} link` : `Edit ${item.label} link`}
              style={{
                color: palette.ink,
                borderColor: isEmpty ? palette.border : "transparent",
              }}
              className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-[transform,opacity,background-color] duration-150 hover:-translate-y-0.5 hover:opacity-100 ${editRingCls} ${
                isEmpty ? "border-dashed opacity-45" : "opacity-85"
              }`}
            >
              <SocialPlatformIcon
                platform={item.platform}
                isDark={palette.isDark}
              />
            </button>
          ) : (
            <a
              key={`${item.platform}-${idx}`}
              href={item.href || "#"}
              target={isExternalHref(item.href) ? "_blank" : undefined}
              rel={isExternalHref(item.href) ? "noopener noreferrer" : undefined}
              onClick={(e) => {
                if (!item.href.trim()) e.preventDefault();
              }}
              aria-label={item.label}
              title={item.label}
              style={{ color: palette.ink }}
              className="inline-flex h-8 w-8 items-center justify-center opacity-85 transition-[transform,opacity] duration-150 hover:-translate-y-0.5 hover:opacity-100"
            >
              <SocialPlatformIcon
                platform={item.platform}
                isDark={palette.isDark}
              />
            </a>
          );
        })}

        {editable && editorBridge?.onEditLink && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              editorBridge.onEditLink?.(
                { kind: "hero-social-add" },
                e.currentTarget
              );
            }}
            aria-label="Add social link"
            title="Add social link"
            style={{
              borderColor: palette.border,
              color: palette.inkMuted,
            }}
            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-dashed opacity-70 transition-[opacity,transform] duration-150 hover:opacity-100 active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ed-selection,#6366f1)]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const shortMonthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});

function formatIsoDate(iso: string): string {
  const dt = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(dt.getTime())) return iso;
  return shortDateFormatter.format(dt);
}

function buildDeterministicHeatmap(seedOffset: number): ActivityDayCell[][] {
  const weeks = 52;
  const days = 7;
  const grid: ActivityDayCell[][] = [];

  for (let w = 0; w < weeks; w++) {
    const col: ActivityDayCell[] = [];
    for (let d = 0; d < days; d++) {
      const hash = Math.abs(
        Math.sin((w + 1) * 12.9898 + (d + 1) * 78.233 + seedOffset * 37.719) *
          43758.5453
      );
      const frac = hash - Math.floor(hash);
      const recencyBoost = w > 24 ? 0.14 : 0;
      const v = frac + recencyBoost;
      const level: 0 | 1 | 2 | 3 | 4 =
        v < 0.48 ? 0 : v < 0.68 ? 1 : v < 0.83 ? 2 : v < 0.94 ? 3 : 4;
      const count = level === 0 ? 0 : level * 2 + (w % 3);
      const monthName = MONTHS[Math.min(11, Math.floor((w / weeks) * 12))];
      col.push({ level, count, date: `${monthName} · W${w + 1}` });
    }
    grid.push(col);
  }
  return grid;
}

function computeMonthMarkers(
  weeks: ActivityDayCell[][],
  isRealDates: boolean
): Array<{ label: string; weekIndex: number }> {
  if (!isRealDates) {
    return MONTHS.map((m, idx) => ({
      label: m,
      weekIndex: Math.round((idx * weeks.length) / 12),
    }));
  }

  const markers: Array<{ label: string; weekIndex: number }> = [];
  let lastMonth = -1;
  weeks.forEach((week, wIdx) => {
    const firstValid = week.find((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.date));
    if (!firstValid) return;
    const dt = new Date(`${firstValid.date}T00:00:00Z`);
    if (Number.isNaN(dt.getTime())) return;
    const month = dt.getUTCMonth();
    if (month !== lastMonth) {
      if (markers.length === 0 || wIdx - markers[markers.length - 1].weekIndex >= 3) {
        markers.push({
          label: shortMonthFormatter.format(dt).toUpperCase(),
          weekIndex: wIdx,
        });
      }
      lastMonth = month;
    }
  });
  return markers;
}

export function VinitActivitySection({
  activity,
  palette,
  editable = false,
  editorBridge,
}: {
  activity: VinitTemplateData["activity"];
  palette: VinitPalette;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
}) {
  const [platform, setPlatform] = useState<"github" | "leetcode">("github");
  const [hovered, setHovered] = useState<{ count: number; label: string } | null>(
    null
  );
  const [profileInput, setProfileInput] = useState("");
  const [syncSocialLink, setSyncSocialLink] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);

  const inputId = useId();
  const errorId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);

  const connectedUsername =
    platform === "github" ? activity.githubUsername : activity.leetcodeUsername;
  const connectedUrl =
    platform === "github" ? activity.githubUrl : activity.leetcodeUrl;
  const liveWeeks =
    platform === "github" ? activity.githubWeeks : activity.leetcodeWeeks;
  const hasConnected = Boolean(
    connectedUsername && liveWeeks && liveWeeks.length > 0
  );

  const previewGithubGrid = useMemo(() => buildDeterministicHeatmap(1), []);
  const previewLeetcodeGrid = useMemo(() => buildDeterministicHeatmap(7), []);
  const grid = hasConnected
    ? (liveWeeks as ActivityDayCell[][])
    : platform === "github"
      ? previewGithubGrid
      : previewLeetcodeGrid;

  const monthMarkers = useMemo(
    () => computeMonthMarkers(grid, hasConnected),
    [grid, hasConnected]
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const syncScroll = () => {
      if (el.scrollWidth > el.clientWidth) {
        el.scrollLeft = el.scrollWidth;
      }
    };
    syncScroll();
    const ro = new ResizeObserver(syncScroll);
    ro.observe(el);
    return () => ro.disconnect();
  }, [platform, hasConnected, grid.length]);

  const handlePlatformSwitch = (next: "github" | "leetcode") => {
    setPlatform(next);
    setHovered(null);
    setConnectError(null);
    setProfileInput("");
  };

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const value = profileInput.trim();
    if (!value) {
      setConnectError(
        platform === "github"
          ? "Enter your GitHub profile URL or username."
          : "Enter your LeetCode profile URL or username."
      );
      return;
    }
    if (!editorBridge?.onConnectActivity) return;

    setConnecting(true);
    setConnectError(null);
    try {
      const res = await editorBridge.onConnectActivity({
        platform,
        profile: value,
        syncSocialLink: platform === "github" ? syncSocialLink : false,
      });
      if (!res.ok) {
        setConnectError(
          res.error || "Unable to load activity right now. Try again."
        );
      } else {
        setProfileInput("");
      }
    } finally {
      setConnecting(false);
    }
  };

  const weekCount = Math.max(52, grid.length);
  const blockSize = 10.5;
  const gap = 2.5;
  const labelHeight = 16;
  const width = weekCount * (blockSize + gap) - gap;
  const height = labelHeight + 7 * (blockSize + gap) - gap;
  const totalValue =
    platform === "github" ? activity.githubTotal : activity.leetcodeTotal;

  return (
    <section className="w-full pt-12 pb-4 @[640px]:pt-16 @[640px]:pb-6">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-2 @[640px]:mb-8">
        <div className="flex items-center gap-2.5">
          <p style={{ color: palette.inkMuted }} className="font-mono text-[15px]">
            <span style={{ color: palette.inkFaint }}>#</span> activity
          </p>

          {hasConnected && connectedUsername && (
            editable && editorBridge?.onManageActivity ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  editorBridge.onManageActivity?.(platform, e.currentTarget);
                }}
                aria-label={`Manage connected ${platform} profile ${connectedUsername}`}
                title="Change, refresh, or disconnect profile"
                style={{
                  borderColor: palette.border,
                  color: palette.inkMuted,
                  backgroundColor: palette.surface,
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] transition-colors hover:opacity-100 ${editRingCls}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>@{connectedUsername}</span>
              </button>
            ) : (
              <a
                href={connectedUrl || "#"}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  borderColor: palette.border,
                  color: palette.inkMuted,
                }}
                className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px] opacity-80 transition-opacity hover:opacity-100"
              >
                <span>@{connectedUsername}</span>
                <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
              </a>
            )
          )}
        </div>

        <div className="flex items-center gap-2 font-mono text-[13px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePlatformSwitch("github");
            }}
            style={{
              color: platform === "github" ? palette.ink : palette.inkMuted,
            }}
            className={`cursor-pointer transition-colors ${
              platform === "github" ? "font-medium" : "opacity-75 hover:opacity-100"
            }`}
          >
            github
          </button>
          <span style={{ color: palette.inkFaint }}>/</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlePlatformSwitch("leetcode");
            }}
            style={{
              color: platform === "leetcode" ? palette.ink : palette.inkMuted,
            }}
            className={`cursor-pointer transition-colors ${
              platform === "leetcode" ? "font-medium" : "opacity-75 hover:opacity-100"
            }`}
          >
            leetcode
          </button>
        </div>
      </div>

      {/* Relative heatmap container preserves identical dimensions between blurred & live states (0 CLS) */}
      <div className="relative">
        <div
          ref={scrollRef}
          aria-hidden={!hasConnected}
          className={`w-full overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden motion-safe:transition-[filter,opacity] motion-safe:duration-300 motion-safe:ease-out @[640px]:overflow-visible ${
            hasConnected
              ? "blur-0 opacity-100"
              : "pointer-events-none select-none blur-[5px] opacity-55"
          }`}
        >
          <div className="w-full min-w-[660px] @[640px]:min-w-0">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="block h-auto w-full select-none font-mono"
              role="img"
              aria-label={
                hasConnected
                  ? `${platform} activity heatmap for ${connectedUsername}`
                  : `${platform} activity heatmap preview`
              }
            >
              {monthMarkers.map((m, idx) => (
                <text
                  key={`${m.label}-${idx}`}
                  x={m.weekIndex * (blockSize + gap)}
                  y={10}
                  fill={palette.inkMuted}
                  fontSize="9.5"
                  letterSpacing="0.06em"
                >
                  {m.label}
                </text>
              ))}

              {grid.map((week, wIdx) =>
                week.map((cell, dIdx) => (
                  <rect
                    key={`${wIdx}-${dIdx}`}
                    x={wIdx * (blockSize + gap)}
                    y={labelHeight + dIdx * (blockSize + gap)}
                    width={blockSize}
                    height={blockSize}
                    rx={2}
                    ry={2}
                    fill={palette.heat[cell.level]}
                    onMouseEnter={() => {
                      if (!hasConnected) return;
                      setHovered({
                        count: cell.count,
                        label: formatIsoDate(cell.date),
                      });
                    }}
                    onMouseLeave={() => setHovered(null)}
                    className="cursor-pointer transition-opacity hover:opacity-80"
                  />
                ))
              )}
            </svg>
          </div>
        </div>

        {/* Overlay card when profile is not connected yet */}
        {!hasConnected && (
          <div className="absolute inset-0 z-10 flex items-center justify-center p-2">
            {editable && editorBridge?.onConnectActivity ? (
              <form
                onSubmit={handleConnectSubmit}
                onClick={(e) => e.stopPropagation()}
                style={{
                  borderColor: palette.border,
                  backgroundColor: palette.isDark
                    ? "rgba(17, 17, 19, 0.88)"
                    : "rgba(255, 255, 255, 0.9)",
                  color: palette.ink,
                }}
                className="w-full max-w-[400px] rounded-xl border px-3.5 py-3 shadow-lg backdrop-blur-md"
              >
                <div className="flex items-center gap-2">
                  <span
                    style={{
                      borderColor: palette.border,
                      backgroundColor: palette.bg,
                    }}
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border"
                  >
                    {platform === "github" ? (
                      <GitHubIcon className="h-3.5 w-3.5" />
                    ) : (
                      <LeetCodeIcon className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-semibold leading-tight">
                      {platform === "github"
                        ? "Connect your GitHub"
                        : "Connect your LeetCode"}
                    </p>
                    <p
                      style={{ color: palette.inkMuted }}
                      className="truncate text-[11px]"
                    >
                      {platform === "github"
                        ? "Paste your profile link to load your live heatmap"
                        : "Paste your LeetCode link to load live submissions"}
                    </p>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-col gap-2 @[440px]:flex-row">
                  <label htmlFor={inputId} className="sr-only">
                    {platform === "github"
                      ? "GitHub profile link or username"
                      : "LeetCode profile link or username"}
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    value={profileInput}
                    onChange={(e) => {
                      setProfileInput(e.target.value);
                      if (connectError) setConnectError(null);
                    }}
                    placeholder={
                      platform === "github"
                        ? "github.com/octocat"
                        : "leetcode.com/u/username"
                    }
                    aria-invalid={Boolean(connectError)}
                    aria-describedby={connectError ? errorId : undefined}
                    style={{
                      borderColor: connectError ? "#ef4444" : palette.border,
                      backgroundColor: palette.bg,
                      color: palette.ink,
                    }}
                    className="h-8 min-w-0 flex-1 rounded-lg border px-2.5 font-mono text-[12px] outline-none focus-visible:ring-2 focus-visible:ring-[var(--ed-selection,#6366f1)]"
                  />
                  <button
                    type="submit"
                    disabled={connecting}
                    className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#4338ca] px-3 text-[12px] font-medium text-white transition-[opacity,transform] duration-150 hover:bg-[#3730a3] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {connecting && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    )}
                    <span>{connecting ? "Loading" : "Load heatmap"}</span>
                  </button>
                </div>

                {platform === "github" && (
                  <label
                    style={{ color: palette.inkMuted }}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1.5 text-[11px] select-none"
                  >
                    <input
                      type="checkbox"
                      checked={syncSocialLink}
                      onChange={(e) => setSyncSocialLink(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-[#4338ca]"
                    />
                    <span>Update GitHub social links too</span>
                  </label>
                )}

                {connectError && (
                  <p
                    id={errorId}
                    role="alert"
                    className="mt-1.5 text-[11px] font-medium text-rose-500"
                  >
                    {connectError}
                  </p>
                )}
              </form>
            ) : (
              <div
                style={{
                  borderColor: palette.border,
                  backgroundColor: palette.isDark
                    ? "rgba(17, 17, 19, 0.8)"
                    : "rgba(255, 255, 255, 0.85)",
                  color: palette.inkMuted,
                }}
                className="rounded-lg border px-3.5 py-2 font-mono text-[11.5px] backdrop-blur-sm"
              >
                Connect your {platform === "github" ? "GitHub" : "LeetCode"} in
                Edit mode to display live activity
              </div>
            )}
          </div>
        )}
      </div>

      <div
        style={{ color: palette.inkMuted }}
        className={`mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider transition-opacity duration-200 ${
          hasConnected ? "opacity-100" : "opacity-45"
        }`}
      >
        <div>
          {!hasConnected ? (
            <span>
              {platform === "github" ? "GITHUB NOT CONNECTED" : "LEETCODE NOT CONNECTED"}
            </span>
          ) : hovered ? (
            <span>
              <strong style={{ color: palette.ink }}>{hovered.count}</strong>{" "}
              {platform === "github" ? "contributions" : "submissions"} ·{" "}
              {hovered.label}
            </span>
          ) : (
            <span>
              <strong style={{ color: palette.ink }}>
                {totalValue.toLocaleString()}
              </strong>{" "}
              {platform === "github" ? "CONTRIBUTIONS" : "SUBMISSIONS"} ·{" "}
              {activity.yearLabel}
            </span>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <span>LESS</span>
          <div className="flex items-center gap-[2.5px]">
            {palette.heat.map((color, idx) => (
              <span
                key={idx}
                style={{ backgroundColor: color }}
                className="inline-block h-[10px] w-[10px] rounded-[2px]"
              />
            ))}
          </div>
          <span>MORE</span>
        </div>
      </div>
    </section>
  );
}

function ProjectCardCover({
  project,
  palette,
  editable,
  editorBridge,
}: {
  project: VinitProject;
  palette: VinitPalette;
  editable: boolean;
  editorBridge?: VinitCanvasEditorBridge;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const loadFailed = Boolean(project.imageSrc && failedSrc === project.imageSrc);
  const showImage = Boolean(project.imageSrc && !loadFailed);

  return (
    <div
      style={{
        borderColor: palette.border,
        background: `linear-gradient(135deg, ${project.accentFrom} 0%, ${project.accentTo} 100%)`,
      }}
      className="group/cover relative aspect-[16/10] w-full overflow-hidden border-b"
    >
      {showImage ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={project.imageSrc}
          alt={project.title || "Project cover"}
          onError={() => setFailedSrc(project.imageSrc ?? null)}
          className="h-full w-full object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10"
        />
      ) : (
        <div className="flex h-full flex-col justify-between p-5">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-white/20" />
            <span className="h-2 w-2 rounded-full bg-white/20" />
            <span className="h-2 w-2 rounded-full bg-white/20" />
          </div>
          <div className="space-y-1.5">
            <p className="font-mono text-[20px] font-semibold tracking-tight text-white/95">
              {project.title}
            </p>
            <div className="h-1.5 w-24 rounded-full bg-white/25" />
            <div className="h-1.5 w-36 rounded-full bg-white/15" />
          </div>
        </div>
      )}

      {/* Full-cover click target in Edit mode to upload or link image */}
      {editable && editorBridge?.onEditImage && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            editorBridge.onEditImage?.(
              {
                kind: "project-cover",
                projectId: project.id,
                url: project.imageSrc,
                accentFrom: project.accentFrom,
                accentTo: project.accentTo,
                title: project.title,
              },
              e.currentTarget
            );
          }}
          aria-label={`Change cover image for ${project.title}`}
          className={`absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-black/40 transition-opacity duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ed-selection,#6366f1)] ${
            loadFailed
              ? "opacity-100"
              : "opacity-0 group-hover/cover:opacity-100 focus-visible:opacity-100"
          }`}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-neutral-950/85 px-3 py-1.5 text-[11.5px] font-medium text-white shadow-md backdrop-blur-sm">
            <ImagePlus className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
            <span>
              {loadFailed
                ? "Image failed to load · Replace"
                : project.imageSrc
                  ? "Change cover"
                  : "Upload or link cover"}
            </span>
          </span>
        </button>
      )}

      {/* Corner ribbon badge (independently clickable in edit mode) */}
      {project.badge ? (
        editable && editorBridge?.onEditLink ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              editorBridge.onEditLink?.(
                {
                  kind: "project-badge",
                  projectId: project.id,
                  badge: project.badge ?? "",
                },
                e.currentTarget
              );
            }}
            aria-label={`Edit badge for ${project.title}`}
            title="Click to edit or remove badge"
            className="absolute top-0 right-0 z-20 h-28 w-28 cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <span className="absolute top-[24px] -right-[34px] block w-[140px] rotate-45 border-y-2 border-dotted border-black/55 bg-amber-400 py-1 text-center font-mono text-[10.5px] font-semibold tracking-wider text-neutral-950 shadow-xs transition-colors hover:bg-amber-300 @[640px]:text-[11px]">
              {project.badge}
            </span>
          </button>
        ) : (
          <div className="pointer-events-none absolute top-0 right-0 h-28 w-28 overflow-hidden">
            <div className="absolute top-[24px] -right-[34px] w-[140px] rotate-45 border-y-2 border-dotted border-black/55 bg-amber-400 py-1 text-center font-mono text-[10.5px] font-semibold tracking-wider text-neutral-950 shadow-xs @[640px]:text-[11px]">
              {project.badge}
            </div>
          </div>
        )
      ) : (
        editable &&
        editorBridge?.onEditLink && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              editorBridge.onEditLink?.(
                {
                  kind: "project-badge",
                  projectId: project.id,
                  badge: "",
                },
                e.currentTarget
              );
            }}
            aria-label={`Add badge to ${project.title}`}
            className="absolute top-2.5 right-2.5 z-20 inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/20 bg-neutral-950/75 px-2 py-0.5 font-mono text-[10px] font-medium text-white/90 opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover/cover:opacity-100 hover:bg-neutral-950 focus-visible:opacity-100"
          >
            <Tag className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Badge</span>
          </button>
        )
      )}
    </div>
  );
}

function InlineChipAdder({
  palette,
  placeholder,
  ariaLabel,
  existingItems = [],
  enableTechSuggestions = false,
  onAdd,
}: {
  palette: VinitPalette;
  placeholder: string;
  ariaLabel: string;
  existingItems?: readonly string[];
  enableTechSuggestions?: boolean;
  onAdd: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [hasNavigated, setHasNavigated] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    placement: "below" | "above";
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const suggestions = useMemo(
    () =>
      enableTechSuggestions && open
        ? searchTechCatalog(draft, existingItems, 6)
        : [],
    [enableTechSuggestions, open, draft, existingItems]
  );

  const updateMenuPos = useCallback(() => {
    const el = inputRef.current;
    if (!el || !el.isConnected) return;
    const rect = el.getBoundingClientRect();
    const menuWidth = 208;
    const estimatedHeight = Math.min(220, suggestions.length * 34 + 12);
    const margin = 10;
    const gap = 6;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const left = Math.max(margin, Math.min(rect.left, vw - menuWidth - margin));
    const spaceBelow = vh - rect.bottom - margin;
    const spaceAbove = rect.top - margin;

    if (spaceBelow < estimatedHeight + gap && spaceAbove > spaceBelow) {
      setMenuPos({
        top: Math.max(margin, rect.top - estimatedHeight - gap),
        left,
        placement: "above",
      });
    } else {
      setMenuPos({
        top: rect.bottom + gap,
        left,
        placement: "below",
      });
    }
  }, [suggestions.length]);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useLayoutEffect(() => {
    if (!open || suggestions.length === 0) return;
    updateMenuPos();
    const raf = requestAnimationFrame(updateMenuPos);
    window.addEventListener("resize", updateMenuPos);
    window.addEventListener("scroll", updateMenuPos, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateMenuPos);
      window.removeEventListener("scroll", updateMenuPos, true);
    };
  }, [open, suggestions.length, updateMenuPos]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target)) return;
      if (dropdownRef.current?.contains(target)) return;
      const clean = draft.trim();
      if (clean) onAdd(clean);
      setDraft("");
      setHasNavigated(false);
      setOpen(false);
    };
    document.addEventListener("pointerdown", handleOutside, true);
    return () => document.removeEventListener("pointerdown", handleOutside, true);
  }, [open, draft, onAdd]);

  const commit = (override?: string) => {
    const clean = (override ?? draft).trim();
    if (clean) {
      onAdd(clean);
    }
    setDraft("");
    setActiveIdx(0);
    setHasNavigated(false);
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={ariaLabel}
        style={{
          borderColor: palette.border,
          color: palette.inkMuted,
        }}
        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-dashed px-2 py-1 font-mono text-[10.5px] opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ed-selection,#6366f1)]"
      >
        <Plus className="h-2.5 w-2.5" aria-hidden="true" />
        <span>Add</span>
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      onClick={(e) => e.stopPropagation()}
      className="relative inline-block"
    >
      <input
        ref={inputRef}
        type="text"
        value={draft}
        aria-label={ariaLabel}
        placeholder={placeholder}
        onChange={(e) => {
          setDraft(e.target.value);
          setActiveIdx(0);
          setHasNavigated(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && suggestions.length > 0) {
            e.preventDefault();
            setHasNavigated(true);
            setActiveIdx((prev) => (prev + 1) % suggestions.length);
          } else if (e.key === "ArrowUp" && suggestions.length > 0) {
            e.preventDefault();
            setHasNavigated(true);
            setActiveIdx(
              (prev) => (prev - 1 + suggestions.length) % suggestions.length
            );
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (hasNavigated && suggestions[activeIdx]) {
              commit(suggestions[activeIdx].name);
            } else if (draft.trim() && suggestions[0]) {
              const q = draft.trim().toLowerCase();
              const top = suggestions[0];
              const isPrefixOrAlias =
                top.name.toLowerCase().startsWith(q) ||
                top.aliases.some((a) => a.toLowerCase() === q);
              commit(isPrefixOrAlias ? top.name : draft);
            } else {
              commit();
            }
          } else if (e.key === "Escape") {
            e.preventDefault();
            setDraft("");
            setHasNavigated(false);
            setOpen(false);
          }
        }}
        style={{
          borderColor: "var(--ed-selection, #6366f1)",
          color: palette.ink,
          backgroundColor: palette.bg,
        }}
        className="h-7 w-32 rounded-md border px-2 font-mono text-[11px] outline-none"
      />

      {suggestions.length > 0 &&
        menuPos &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={dropdownRef}
            role="listbox"
            aria-label="Suggested technologies"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "fixed",
              top: `${menuPos.top}px`,
              left: `${menuPos.left}px`,
              width: "208px",
              borderColor: palette.border,
              backgroundColor: palette.surface,
              color: palette.ink,
              transformOrigin:
                menuPos.placement === "below" ? "top left" : "bottom left",
            }}
            className="z-[90] overflow-hidden rounded-lg border py-1 shadow-[0_14px_34px_-8px_rgba(0,0,0,0.45)]"
          >
            {suggestions.map((tech, idx) => (
              <button
                key={tech.id}
                type="button"
                role="option"
                aria-selected={idx === activeIdx}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => commit(tech.name)}
                onMouseEnter={() => {
                  setActiveIdx(idx);
                  setHasNavigated(true);
                }}
                style={{
                  backgroundColor:
                    idx === activeIdx
                      ? palette.isDark
                        ? "rgba(255,255,255,0.08)"
                        : "rgba(0,0,0,0.05)"
                      : "transparent",
                }}
                className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-[12px] transition-colors"
              >
                <TechStackIcon
                  name={tech.name}
                  isDark={palette.isDark}
                  className="h-3.5 w-3.5"
                />
                <span className="truncate font-medium">{tech.name}</span>
                <span
                  style={{ color: palette.inkMuted }}
                  className="ml-auto shrink-0 font-mono text-[9.5px]"
                >
                  {tech.category === "Cloud & DevOps"
                    ? "Cloud"
                    : tech.category === "AI & Mobile"
                      ? "AI/Mob"
                      : tech.category}
                </span>
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}

export function VinitProjectsSection({
  projects,
  palette,
  editable = false,
  editorBridge,
  onChangeProjects,
}: {
  projects: VinitProject[];
  palette: VinitPalette;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
  onChangeProjects?: (next: VinitProject[]) => void;
}) {
  const updateProject = (id: string, patch: Partial<VinitProject>) => {
    onChangeProjects?.(
      projects.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  return (
    <section className="w-full pt-6 pb-10 @[640px]:pt-8 @[640px]:pb-12">
      <p style={{ color: palette.inkMuted }} className="mb-8 font-mono text-[15px]">
        <span style={{ color: palette.inkFaint }}>#</span> projects
      </p>

      <div className="grid grid-cols-1 gap-6 @[640px]:grid-cols-2">
        {projects.map((project) => (
          <article
            key={project.id}
            style={{
              borderColor: palette.border,
              backgroundColor: palette.bg,
            }}
            className="group relative flex flex-col overflow-hidden rounded-xl border transition-colors"
          >
            <ProjectCardCover
              project={project}
              palette={palette}
              editable={editable}
              editorBridge={editorBridge}
            />

            <div className="flex flex-1 flex-col gap-3 p-5">
              <div className="flex items-center justify-between gap-3">
                <InlineText
                  as="h3"
                  value={project.title}
                  editable={editable}
                  onChange={(title) => updateProject(project.id, { title })}
                  style={{ color: palette.ink }}
                  className="text-[16px] font-medium tracking-[-0.01em]"
                />

                <div className="flex shrink-0 items-center gap-3">
                  {editable && editorBridge?.onEditLink ? (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          editorBridge.onEditLink?.(
                            {
                              kind: "project-live",
                              projectId: project.id,
                              href: project.liveHref ?? "",
                            },
                            e.currentTarget
                          );
                        }}
                        aria-label={
                          project.liveHref
                            ? `Edit live link for ${project.title}`
                            : `Add live link for ${project.title}`
                        }
                        title={
                          project.liveHref ? "Edit live link" : "Add live link"
                        }
                        style={{
                          color: palette.inkMuted,
                          borderColor: project.liveHref
                            ? "transparent"
                            : palette.border,
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 text-[12.5px] font-medium ${editRingCls} ${
                          project.liveHref
                            ? "hover:opacity-100"
                            : "border border-dashed text-[11px] opacity-65 hover:opacity-100"
                        }`}
                      >
                        {project.liveHref ? (
                          <>
                            <span>Live</span>
                            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>Live</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          editorBridge.onEditLink?.(
                            {
                              kind: "project-repo",
                              projectId: project.id,
                              href: project.repoHref,
                              stars: project.stars,
                            },
                            e.currentTarget
                          );
                        }}
                        aria-label={`Edit GitHub repository link for ${project.title}`}
                        title="Edit GitHub link and stars"
                        style={{ color: palette.inkMuted }}
                        className={`inline-flex cursor-pointer items-center gap-1.5 px-1.5 py-0.5 font-mono text-[12px] ${editRingCls} ${
                          project.repoHref.trim() ? "" : "opacity-50"
                        }`}
                      >
                        <GitHubIcon className="h-4 w-4" />
                        {typeof project.stars === "number" && (
                          <span className="inline-flex items-center gap-1">
                            <Star className="h-3 w-3 fill-current opacity-75" aria-hidden="true" />
                            <span>{project.stars}</span>
                          </span>
                        )}
                      </button>
                    </>
                  ) : (
                    <>
                      {project.liveHref && (
                        <a
                          href={project.liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: palette.inkMuted }}
                          className="inline-flex items-center gap-1 text-[13px] font-medium hover:opacity-100"
                        >
                          <span>Live</span>
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                        </a>
                      )}
                      {project.repoHref && (
                        <a
                          href={project.repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: palette.inkMuted }}
                          className="inline-flex items-center gap-1.5 font-mono text-[12px]"
                        >
                          <GitHubIcon className="h-4 w-4" />
                          {typeof project.stars === "number" && (
                            <span className="inline-flex items-center gap-1">
                              <Star className="h-3 w-3 fill-current opacity-75" aria-hidden="true" />
                              <span>{project.stars}</span>
                            </span>
                          )}
                        </a>
                      )}
                    </>
                  )}
                </div>
              </div>

              <InlineText
                as="p"
                multiline
                value={project.description}
                editable={editable}
                onChange={(description) =>
                  updateProject(project.id, { description })
                }
                style={{ color: palette.inkMuted }}
                className="text-[14px] leading-[1.6]"
              />

              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
                {project.stack.map((tech, techIdx) => (
                  <span
                    key={`${tech}-${techIdx}`}
                    style={{
                      borderColor: palette.border,
                      color: palette.inkMuted,
                    }}
                    className="group/chip inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10.5px]"
                  >
                    <TechStackIcon
                      name={tech}
                      isDark={palette.isDark}
                      className="h-3 w-3"
                    />
                    <span>{tech}</span>
                    {editable && onChangeProjects && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          updateProject(project.id, {
                            stack: project.stack.filter((_, i) => i !== techIdx),
                          });
                        }}
                        aria-label={`Remove ${tech} from ${project.title}`}
                        className="-mr-0.5 inline-flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded opacity-55 transition-opacity hover:opacity-100"
                      >
                        <X className="h-2.5 w-2.5" aria-hidden="true" />
                      </button>
                    )}
                  </span>
                ))}

                {editable && onChangeProjects && (
                  <InlineChipAdder
                    palette={palette}
                    placeholder="Next.js"
                    ariaLabel={`Add technology to ${project.title}`}
                    existingItems={project.stack}
                    enableTechSuggestions
                    onAdd={(tech) => {
                      if (project.stack.includes(tech)) return;
                      updateProject(project.id, {
                        stack: [...project.stack, tech],
                      });
                    }}
                  />
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function VinitBlogsSection({
  blogs,
  palette,
  editable = false,
  editorBridge,
  onChangeBlogs,
}: {
  blogs: VinitBlog[];
  palette: VinitPalette;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
  onChangeBlogs?: (next: VinitBlog[]) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);

  const updateBlog = (id: string, patch: Partial<VinitBlog>) => {
    onChangeBlogs?.(blogs.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  return (
    <section className="w-full pb-10 @[640px]:pb-12">
      <p style={{ color: palette.inkMuted }} className="mb-5 font-mono text-[15px]">
        <span style={{ color: palette.inkFaint }}>#</span> blogs
      </p>

      <div style={{ borderColor: palette.border }} className="divide-y">
        {blogs.map((blog) => {
          const isOpen = openId === blog.id;
          const linkLabel = inferArticleLinkLabel(blog.href);
          return (
            <div
              key={blog.id}
              style={{ borderColor: palette.border }}
              className="py-3.5 first:pt-0 last:pb-0"
            >
              <div className="flex w-full items-center justify-between gap-2 py-1">
                <InlineText
                  as="span"
                  value={blog.title}
                  editable={editable}
                  onChange={(title) => updateBlog(blog.id, { title })}
                  style={{ color: palette.ink }}
                  className="flex-1 pr-2 text-[14px] font-medium leading-snug @[640px]:text-[14.5px]"
                />
                {editable && editorBridge?.onEditLink && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      editorBridge.onEditLink?.(
                        {
                          kind: "blog-link",
                          blogId: blog.id,
                          href: blog.href,
                          title: blog.title,
                        },
                        e.currentTarget
                      );
                    }}
                    aria-label={`Edit link for ${blog.title}`}
                    title="Edit article link"
                    style={{ color: palette.inkMuted }}
                    className={`inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center opacity-70 hover:opacity-100 ${editRingCls}`}
                  >
                    <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenId((prev) => (prev === blog.id ? null : blog.id));
                  }}
                  aria-expanded={isOpen}
                  aria-label={`Toggle ${blog.title}`}
                  className="shrink-0 cursor-pointer p-1"
                >
                  <ChevronDown
                    style={{ color: palette.inkMuted }}
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {isOpen && (
                <div className="pt-2 pb-1">
                  <InlineText
                    as="p"
                    multiline
                    value={blog.description}
                    editable={editable}
                    onChange={(description) =>
                      updateBlog(blog.id, { description })
                    }
                    style={{ color: palette.inkMuted }}
                    className="text-[13px] leading-relaxed @[640px]:text-[13.5px]"
                  />
                  <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[11px]">
                    <InlineText
                      value={blog.readTime}
                      editable={editable}
                      onChange={(readTime) => updateBlog(blog.id, { readTime })}
                      style={{ color: palette.inkMuted }}
                    />
                    {editable && editorBridge?.onEditLink ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          editorBridge.onEditLink?.(
                            {
                              kind: "blog-link",
                              blogId: blog.id,
                              href: blog.href,
                              title: blog.title,
                            },
                            e.currentTarget
                          );
                        }}
                        style={{ color: palette.ink }}
                        className={`inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 hover:underline underline-offset-4 ${editRingCls}`}
                      >
                        <span>{blog.href.trim() ? linkLabel : "Add article link"}</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    ) : (
                      blog.href.trim() && (
                        <a
                          href={blog.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: palette.ink }}
                          className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                        >
                          <span>{linkLabel}</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function VinitAchievementsSection({
  achievements,
  palette,
  editable = false,
  editorBridge,
  onChangeAchievements,
}: {
  achievements: VinitAchievement[];
  palette: VinitPalette;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
  onChangeAchievements?: (next: VinitAchievement[]) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(
    achievements[0]?.id ?? null
  );

  const updateItem = (id: string, patch: Partial<VinitAchievement>) => {
    onChangeAchievements?.(
      achievements.map((a) => (a.id === id ? { ...a, ...patch } : a))
    );
  };

  return (
    <section className="w-full pb-10 @[640px]:pb-12">
      <p style={{ color: palette.inkMuted }} className="mb-6 font-mono text-[15px]">
        <span style={{ color: palette.inkFaint }}>#</span> achievements
      </p>

      <div
        style={{ borderColor: palette.border }}
        className="relative ml-2 space-y-6 border-l pl-5 @[640px]:ml-2.5 @[640px]:pl-6"
      >
        {achievements.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} className="relative">
              <div
                style={{
                  borderColor: isOpen ? palette.ink : palette.border,
                  backgroundColor: isOpen ? palette.ink : palette.bg,
                }}
                className="absolute top-1.5 -left-[25.5px] h-2.5 w-2.5 rounded-full border-2 transition-colors @[640px]:-left-[29.5px]"
              />

              <div className="flex w-full items-start justify-between gap-3">
                <div className="flex flex-1 flex-col gap-0.5">
                  <p
                    style={{ color: palette.ink }}
                    className="text-[14px] font-medium leading-snug @[640px]:text-[14.5px]"
                  >
                    <InlineText
                      value={item.award}
                      editable={editable}
                      onChange={(award) => updateItem(item.id, { award })}
                    />{" "}
                    -{" "}
                    <InlineText
                      value={item.title}
                      editable={editable}
                      onChange={(title) => updateItem(item.id, { title })}
                    />
                  </p>
                  <p
                    style={{ color: palette.inkMuted }}
                    className="font-mono text-[11.5px]"
                  >
                    <InlineText
                      value={item.location}
                      editable={editable}
                      onChange={(location) => updateItem(item.id, { location })}
                    />{" "}
                    ·{" "}
                    <InlineText
                      value={item.year}
                      editable={editable}
                      onChange={(year) => updateItem(item.id, { year })}
                    />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenId((prev) => (prev === item.id ? null : item.id));
                  }}
                  aria-expanded={isOpen}
                  aria-label={`Toggle ${item.title}`}
                  className="mt-0.5 shrink-0 cursor-pointer p-1"
                >
                  <ChevronDown
                    style={{ color: palette.inkMuted }}
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>

              {isOpen && (
                <div className="pt-2.5 pb-1">
                  <InlineText
                    as="p"
                    multiline
                    value={item.description}
                    editable={editable}
                    onChange={(description) =>
                      updateItem(item.id, { description })
                    }
                    style={{ color: palette.inkMuted }}
                    className="text-[13px] leading-relaxed @[640px]:text-[13.5px]"
                  />
                  <div className="mt-3 flex items-center justify-between gap-3 font-mono text-[11px]">
                    <InlineText
                      value={item.highlight}
                      editable={editable}
                      onChange={(highlight) =>
                        updateItem(item.id, { highlight })
                      }
                      style={{ color: palette.inkMuted }}
                    />
                    {editable && editorBridge?.onEditLink ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          editorBridge.onEditLink?.(
                            {
                              kind: "achievement-cert",
                              achievementId: item.id,
                              href: item.certificateUrl ?? "",
                              title: item.title,
                            },
                            e.currentTarget
                          );
                        }}
                        style={{
                          color: item.certificateUrl
                            ? palette.ink
                            : palette.inkMuted,
                          borderColor: item.certificateUrl
                            ? "transparent"
                            : palette.border,
                        }}
                        className={`inline-flex cursor-pointer items-center gap-1 px-1.5 py-0.5 ${editRingCls} ${
                          item.certificateUrl
                            ? "hover:underline underline-offset-4"
                            : "border border-dashed opacity-70 hover:opacity-100"
                        }`}
                      >
                        {item.certificateUrl ? (
                          <>
                            <span>Certificate</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>Certificate link</span>
                          </>
                        )}
                      </button>
                    ) : (
                      item.certificateUrl && (
                        <a
                          href={item.certificateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: palette.ink }}
                          className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                        >
                          <span>Certificate</span>
                          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function VinitTechStackSection({
  techStack,
  palette,
  editable = false,
  onChangeTechStack,
}: {
  techStack: string[];
  palette: VinitPalette;
  editable?: boolean;
  onChangeTechStack?: (next: string[]) => void;
}) {
  return (
    <section className="w-full pb-10 @[640px]:pb-12">
      <p style={{ color: palette.inkMuted }} className="mb-5 font-mono text-[15px]">
        <span style={{ color: palette.inkFaint }}>#</span> tech stack
      </p>

      <div className="flex flex-wrap items-center gap-1.5 @[640px]:gap-2.5">
        {techStack.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            style={{
              borderColor: palette.border,
              color: palette.ink,
              backgroundColor: palette.bg,
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2.5 py-1 text-[11.5px] font-medium leading-none transition-transform duration-150 hover:-translate-y-0.5 @[640px]:gap-2 @[640px]:px-3 @[640px]:py-1.5 @[640px]:text-[12.5px]"
          >
            <TechStackIcon
              name={item}
              isDark={palette.isDark}
              className="h-3.5 w-3.5 @[640px]:h-4 @[640px]:w-4"
            />
            <span>{item}</span>
            {editable && onChangeTechStack && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeTechStack(techStack.filter((_, i) => i !== idx));
                }}
                aria-label={`Remove ${item}`}
                className="-mr-0.5 inline-flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded opacity-55 transition-opacity hover:opacity-100"
              >
                <X className="h-2.5 w-2.5" aria-hidden="true" />
              </button>
            )}
          </span>
        ))}

        {editable && onChangeTechStack && (
          <InlineChipAdder
            palette={palette}
            placeholder="Rust"
            ariaLabel="Add skill to tech stack"
            existingItems={techStack}
            enableTechSuggestions
            onAdd={(skill) => {
              if (techStack.includes(skill)) return;
              onChangeTechStack([...techStack, skill]);
            }}
          />
        )}
      </div>
    </section>
  );
}

export function VinitContactSection({
  contact,
  palette,
  editable = false,
  editorBridge,
}: {
  contact: VinitTemplateData["contact"];
  palette: VinitPalette;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  const openChannelEditor = (
    channel: "email" | "calHref" | "xHref" | "linkedinHref",
    value: string,
    el: HTMLElement
  ) => {
    editorBridge?.onEditLink?.(
      { kind: "contact-channel", channel, value },
      el
    );
  };

  return (
    <section className="w-full pt-4 pb-8">
      <p style={{ color: palette.inkMuted }} className="mb-6 font-mono text-[15px]">
        <span style={{ color: palette.inkFaint }}>#</span> contact
      </p>

      <div className="flex flex-col items-start gap-4 @[640px]:flex-row @[640px]:gap-6">
        <div className="grid w-full shrink-0 grid-cols-4 gap-2 @[640px]:flex @[640px]:w-auto @[640px]:flex-col @[640px]:gap-2">
          <button
            type="button"
            onClick={(e) => {
              if (editable && editorBridge?.onEditLink) {
                e.stopPropagation();
                openChannelEditor("email", contact.email, e.currentTarget);
                return;
              }
              void handleCopy();
            }}
            aria-label={
              editable ? "Edit contact email" : copied ? "Copied email" : "Copy email"
            }
            title={
              editable
                ? "Click to edit email address"
                : copied
                  ? "Copied email!"
                  : "Copy email"
            }
            style={{ borderColor: palette.border, color: palette.inkMuted }}
            className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border transition-colors @[640px]:h-9 @[640px]:w-9 ${
              editable ? editRingCls : ""
            }`}
          >
            {!editable && copied ? (
              <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
            ) : (
              <Mail className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>

          {editable && editorBridge?.onEditLink ? (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openChannelEditor("calHref", contact.calHref, e.currentTarget);
                }}
                aria-label="Edit booking calendar link"
                title="Click to edit calendar booking link"
                style={{ borderColor: palette.border, color: palette.inkMuted }}
                className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9 ${editRingCls} ${
                  contact.calHref.trim() ? "" : "border-dashed opacity-55"
                }`}
              >
                <Calendar className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openChannelEditor("xHref", contact.xHref, e.currentTarget);
                }}
                aria-label="Edit X contact link"
                title="Click to edit X link"
                style={{ borderColor: palette.border, color: palette.inkMuted }}
                className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9 ${editRingCls} ${
                  contact.xHref.trim() ? "" : "border-dashed opacity-55"
                }`}
              >
                <XIcon className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  openChannelEditor(
                    "linkedinHref",
                    contact.linkedinHref,
                    e.currentTarget
                  );
                }}
                aria-label="Edit LinkedIn contact link"
                title="Click to edit LinkedIn link"
                style={{ borderColor: palette.border }}
                className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9 ${editRingCls} ${
                  contact.linkedinHref.trim() ? "" : "border-dashed opacity-55"
                }`}
              >
                <LinkedInIcon className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <a
                href={contact.calHref || "#"}
                target={isExternalHref(contact.calHref) ? "_blank" : undefined}
                rel={isExternalHref(contact.calHref) ? "noopener noreferrer" : undefined}
                onClick={(e) => {
                  if (!contact.calHref.trim()) e.preventDefault();
                }}
                aria-label="Book a call"
                title="Book a call"
                style={{ borderColor: palette.border, color: palette.inkMuted }}
                className="flex h-10 w-full items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9"
              >
                <Calendar className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
              </a>
              <a
                href={contact.xHref || "#"}
                target={isExternalHref(contact.xHref) ? "_blank" : undefined}
                rel={isExternalHref(contact.xHref) ? "noopener noreferrer" : undefined}
                onClick={(e) => {
                  if (!contact.xHref.trim()) e.preventDefault();
                }}
                aria-label="Message on X"
                title="DM on X"
                style={{ borderColor: palette.border, color: palette.inkMuted }}
                className="flex h-10 w-full items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9"
              >
                <XIcon className="h-3.5 w-3.5" />
              </a>
              <a
                href={contact.linkedinHref || "#"}
                target={isExternalHref(contact.linkedinHref) ? "_blank" : undefined}
                rel={
                  isExternalHref(contact.linkedinHref)
                    ? "noopener noreferrer"
                    : undefined
                }
                onClick={(e) => {
                  if (!contact.linkedinHref.trim()) e.preventDefault();
                }}
                aria-label="Connect on LinkedIn"
                title="LinkedIn"
                style={{ borderColor: palette.border }}
                className="flex h-10 w-full items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9"
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
            </>
          )}
        </div>

        <div
          style={{ borderColor: palette.border }}
          className="w-full flex-1 rounded-xl border p-3.5 @[640px]:p-4"
        >
          <div className="flex flex-col gap-2.5">
            <input
              type="text"
              readOnly
              placeholder="Your email or @handle"
              aria-label="Your email or handle"
              style={{
                borderColor: palette.border,
                color: palette.ink,
              }}
              className="w-full rounded-md border bg-transparent px-3 py-1.5 font-mono text-[13px] outline-none"
            />
            <textarea
              rows={2}
              readOnly
              placeholder="Write a quick message..."
              aria-label="Message"
              style={{
                borderColor: palette.border,
                color: palette.ink,
              }}
              className="w-full resize-none rounded-md border bg-transparent px-3 py-1.5 text-[13px] leading-relaxed outline-none"
            />
            <div className="flex min-h-[28px] items-center justify-between pt-0.5">
              <span
                style={{ color: palette.inkMuted }}
                className="font-mono text-[10.5px] opacity-75"
              >
                Direct message
              </span>
              <button
                type="button"
                style={{
                  borderColor: palette.border,
                  color: palette.ink,
                }}
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1 font-mono text-[11.5px]"
              >
                <span>Send</span>
                <Send className="h-2.5 w-2.5 text-emerald-500" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function VinitFooterSection({
  footer,
  palette,
  editable = false,
  editorBridge,
  onChangeFooter,
}: {
  footer: VinitTemplateData["footer"];
  palette: VinitPalette;
  editable?: boolean;
  editorBridge?: VinitCanvasEditorBridge;
  onChangeFooter?: (patch: Partial<VinitTemplateData["footer"]>) => void;
}) {
  return (
    <footer className="w-full pt-4 pb-14 @[640px]:pb-20">
      <div
        style={{ borderColor: palette.border }}
        className="mb-8 w-full border-t @[640px]:mb-10"
      />

      <div className="flex flex-col items-center justify-between gap-6 text-center @[640px]:flex-row @[640px]:items-start @[640px]:text-left">
        <div className="flex flex-col items-center @[640px]:items-start">
          <span
            style={{ color: palette.inkMuted }}
            className="mb-3 font-mono text-[11px] tracking-widest uppercase"
          >
            CONNECT
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2.5 @[640px]:justify-start">
            {footer.socials.map((item, idx) => {
              const isEmpty = !item.href.trim();
              return editable && editorBridge?.onEditLink ? (
                <button
                  key={`${item.platform}-${idx}`}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    editorBridge.onEditLink?.(
                      {
                        kind: "footer-social",
                        index: idx,
                        platform: item.platform,
                        label: item.label,
                        href: item.href,
                      },
                      e.currentTarget
                    );
                  }}
                  aria-label={`Edit footer ${item.label} link`}
                  title={
                    isEmpty
                      ? `Add ${item.label} link`
                      : `Edit ${item.label} link`
                  }
                  style={{
                    color: palette.ink,
                    borderColor: isEmpty ? palette.border : "transparent",
                  }}
                  className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border hover:opacity-100 ${editRingCls} ${
                    isEmpty ? "border-dashed opacity-45" : "opacity-80"
                  }`}
                >
                  <SocialPlatformIcon
                    platform={item.platform}
                    isDark={palette.isDark}
                    className="h-4 w-4"
                  />
                </button>
              ) : (
                <a
                  key={`${item.platform}-${idx}`}
                  href={item.href || "#"}
                  target={isExternalHref(item.href) ? "_blank" : undefined}
                  rel={
                    isExternalHref(item.href) ? "noopener noreferrer" : undefined
                  }
                  onClick={(e) => {
                    if (!item.href.trim()) e.preventDefault();
                  }}
                  aria-label={item.label}
                  title={item.label}
                  style={{ color: palette.ink }}
                  className="inline-flex h-6 w-6 items-center justify-center opacity-80 hover:opacity-100"
                >
                  <SocialPlatformIcon
                    platform={item.platform}
                    isDark={palette.isDark}
                    className="h-4 w-4"
                  />
                </a>
              );
            })}

            {editable && editorBridge?.onEditLink && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  editorBridge.onEditLink?.(
                    { kind: "footer-social-add" },
                    e.currentTarget
                  );
                }}
                aria-label="Add footer social link"
                title="Add social link"
                style={{
                  borderColor: palette.border,
                  color: palette.inkMuted,
                }}
                className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-dashed opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ed-selection,#6366f1)]"
              >
                <Plus className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center text-center font-mono text-[12px] @[640px]:items-end @[640px]:text-right">
          <div style={{ color: palette.inkMuted }}>
            <InlineText
              value={footer.location}
              editable={editable}
              onChange={(location) => onChangeFooter?.({ location })}
              style={{ color: palette.ink }}
            />
            <span className="mx-1.5 opacity-50">·</span>
            <span>IST</span>
          </div>
          <div style={{ color: palette.inkMuted }} className="mt-1 opacity-80">
            <span style={{ color: palette.ink }} className="font-medium">
              {footer.visitorLabel}
            </span>{" "}
            visitor
          </div>
        </div>
      </div>

      <div
        style={{ color: palette.inkMuted }}
        className="mt-10 flex flex-col items-center justify-between gap-4 text-center font-mono text-[12px] @[640px]:mt-12 @[640px]:flex-row @[640px]:text-left"
      >
        <div className="order-2 @[640px]:order-1">
          Designed &amp; developed by{" "}
          <InlineText
            value={footer.creditName}
            editable={editable}
            onChange={(creditName) => onChangeFooter?.({ creditName })}
            style={{ color: palette.ink }}
            className="font-medium"
          />{" "}
          · ©2026
        </div>
        <span
          style={{ borderColor: palette.border }}
          className="order-1 inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1 text-[11.5px] @[640px]:order-2"
        >
          <span>Back to top</span>
          <span>↑</span>
        </span>
      </div>
    </footer>
  );
}
