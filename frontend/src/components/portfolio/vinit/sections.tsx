"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  Calendar,
  Check,
  ChevronDown,
  Mail,
  Moon,
  Send,
  Star,
  Sun,
} from "lucide-react";
import {
  VinitAchievement,
  VinitBlog,
  VinitProject,
  VinitTemplateData,
} from "@/templates/vinit-developer";
import {
  GitHubIcon,
  LinkedInIcon,
  SocialPlatformIcon,
  XIcon,
} from "./brand-icons";
import { InlineText } from "./inline-text";
import { SafeRichHtml } from "./safe-html";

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

export function VinitNavbarSection({
  navLinks,
  palette,
  onToggleMode,
}: {
  navLinks: VinitTemplateData["navLinks"];
  palette: VinitPalette;
  onToggleMode?: () => void;
}) {
  return (
    <header className="flex w-full items-center justify-between pt-8 pb-12 @[640px]:pb-14">
      <nav
        aria-label="Portfolio navigation"
        className="flex items-center gap-5 text-[14px] @[640px]:gap-7"
      >
        {navLinks.map((item, idx) => (
          <a
            key={item.label}
            href={item.href}
            onClick={(e) => e.preventDefault()}
            style={{ color: idx === 0 ? palette.ink : palette.inkMuted }}
            className={`whitespace-nowrap transition-opacity hover:opacity-100 ${
              idx === 0 ? "font-medium" : "font-normal opacity-85"
            }`}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <button
        type="button"
        onClick={onToggleMode}
        aria-label="Toggle portfolio preview theme"
        style={{ color: palette.inkMuted }}
        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-opacity hover:opacity-100"
      >
        {palette.isDark ? (
          <Sun className="h-4 w-4" strokeWidth={1.8} />
        ) : (
          <Moon className="h-4 w-4" strokeWidth={1.8} />
        )}
      </button>
    </header>
  );
}

export function VinitHeroSection({
  hero,
  palette,
  editable = false,
  onChangeHero,
  renderBio,
}: {
  hero: VinitTemplateData["hero"];
  palette: VinitPalette;
  editable?: boolean;
  onChangeHero?: (patch: Partial<VinitTemplateData["hero"]>) => void;
  renderBio?: (bioHtml: string, style: React.CSSProperties) => React.ReactNode;
}) {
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

  return (
    <section className="flex w-full flex-col pt-4 pb-4">
      <div className="relative">
        {/* Hand-drawn curly arrow only when container has room outside the 720px column */}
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

          {/* Tilted squircle avatar badge */}
          <span className="my-1 inline-flex items-center align-middle">
            <span
              style={{
                borderColor: palette.border,
                background: palette.isDark
                  ? "linear-gradient(135deg, #27272a 0%, #18181b 100%)"
                  : "linear-gradient(135deg, #f4f4f5 0%, #e4e4e7 100%)",
              }}
              className="relative inline-flex h-14 w-14 -rotate-6 items-center justify-center overflow-hidden rounded-[18px] border transition-transform duration-300 ease-out hover:rotate-0 @[640px]:h-16 @[640px]:w-16 @[768px]:h-[72px] @[768px]:w-[72px]"
            >
              {hero.avatarUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={hero.avatarUrl}
                  alt={hero.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <InlineText
                  value={hero.avatarInitials}
                  editable={editable}
                  maxLength={3}
                  transformOnBlur={(v) => v.toUpperCase()}
                  onChange={(avatarInitials) =>
                    onChangeHero?.({ avatarInitials })
                  }
                  style={{ color: palette.ink }}
                  className="font-mono text-[18px] font-semibold uppercase tracking-tight @[640px]:text-[21px]"
                />
              )}
            </span>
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

      {/* About Rich Text Bio (Google Docs-style Tiptap in Edit mode, SafeRichHtml in Preview/Export) */}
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
      <div className="mt-8 flex flex-wrap items-center gap-5">
        {hero.socials.map((item) => (
          <a
            key={item.label}
            href={item.href}
            onClick={(e) => e.preventDefault()}
            aria-label={item.label}
            title={item.label}
            style={{ color: palette.ink }}
            className="inline-flex items-center justify-center opacity-85 transition-transform duration-150 hover:-translate-y-0.5 hover:opacity-100"
          >
            <SocialPlatformIcon platform={item.platform} />
          </a>
        ))}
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

function buildDeterministicHeatmap(seedOffset: number) {
  const weeks = 52;
  const days = 7;
  const grid: Array<Array<{ level: 0 | 1 | 2 | 3 | 4; count: number; label: string }>> = [];

  for (let w = 0; w < weeks; w++) {
    const col: Array<{ level: 0 | 1 | 2 | 3 | 4; count: number; label: string }> = [];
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
      col.push({ level, count, label: `${monthName} · W${w + 1}` });
    }
    grid.push(col);
  }
  return grid;
}

export function VinitActivitySection({
  activity,
  palette,
}: {
  activity: VinitTemplateData["activity"];
  palette: VinitPalette;
}) {
  const [platform, setPlatform] = useState<"github" | "leetcode">("github");
  const [hovered, setHovered] = useState<{ count: number; label: string } | null>(
    null
  );
  const scrollRef = useRef<HTMLDivElement>(null);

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
  }, [platform]);

  const githubGrid = useMemo(() => buildDeterministicHeatmap(1), []);
  const leetcodeGrid = useMemo(() => buildDeterministicHeatmap(7), []);
  const grid = platform === "github" ? githubGrid : leetcodeGrid;

  const blockSize = 10.5;
  const gap = 2.5;
  const labelHeight = 16;
  const width = 52 * (blockSize + gap) - gap;
  const height = labelHeight + 7 * (blockSize + gap) - gap;

  return (
    <section className="w-full pt-12 pb-4 @[640px]:pt-16 @[640px]:pb-6">
      <div className="mb-7 flex items-center justify-between @[640px]:mb-8">
        <p style={{ color: palette.inkMuted }} className="font-mono text-[15px]">
          <span style={{ color: palette.inkFaint }}>#</span> activity
        </p>

        <div className="flex items-center gap-2 font-mono text-[13px]">
          <button
            type="button"
            onClick={() => setPlatform("github")}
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
            onClick={() => setPlatform("leetcode")}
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

      <div
        ref={scrollRef}
        className="w-full overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden @[640px]:overflow-visible"
      >
        <div className="w-full min-w-[660px] @[640px]:min-w-0">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="block h-auto w-full select-none font-mono"
            role="img"
            aria-label={`${platform} activity heatmap`}
          >
            {MONTHS.map((m, idx) => (
              <text
                key={m}
                x={Math.round((idx * 52) / 12) * (blockSize + gap)}
                y={10}
                fill={palette.inkMuted}
                fontSize="9.5"
                letterSpacing="0.06em"
              >
                {m}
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
                  onMouseEnter={() =>
                    setHovered({ count: cell.count, label: cell.label })
                  }
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer transition-opacity hover:opacity-80"
                />
              ))
            )}
          </svg>
        </div>
      </div>

      <div
        style={{ color: palette.inkMuted }}
        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider"
      >
        <div>
          {hovered ? (
            <span>
              <strong style={{ color: palette.ink }}>{hovered.count}</strong>{" "}
              {platform === "github" ? "contributions" : "submissions"} ({hovered.label})
            </span>
          ) : (
            <span>
              <strong style={{ color: palette.ink }}>
                {platform === "github"
                  ? activity.githubTotal
                  : activity.leetcodeTotal}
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

export function VinitProjectsSection({
  projects,
  palette,
  editable = false,
  onChangeProjects,
}: {
  projects: VinitProject[];
  palette: VinitPalette;
  editable?: boolean;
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
            <div
              style={{
                borderColor: palette.border,
                background: `linear-gradient(135deg, ${project.accentFrom} 0%, ${project.accentTo} 100%)`,
              }}
              className="relative aspect-[16/10] w-full overflow-hidden border-b p-5"
            >
              {project.imageSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={project.imageSrc}
                  alt={project.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col justify-between">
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

              {project.badge && (
                <div className="pointer-events-none absolute top-0 right-0 h-28 w-28 overflow-hidden">
                  <div className="absolute top-[24px] -right-[34px] w-[140px] rotate-45 border-y-2 border-dotted border-black/55 bg-amber-400 py-1 text-center font-mono text-[10.5px] font-semibold tracking-wider text-neutral-950 shadow-xs @[640px]:text-[11px]">
                    {project.badge}
                  </div>
                </div>
              )}
            </div>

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

                <div className="flex shrink-0 items-center gap-4">
                  {project.liveHref && (
                    <a
                      href={project.liveHref}
                      onClick={(e) => e.preventDefault()}
                      style={{ color: palette.inkMuted }}
                      className="inline-flex items-center gap-1 text-[13px] font-medium hover:opacity-100"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                    </a>
                  )}
                  <a
                    href={project.repoHref}
                    onClick={(e) => e.preventDefault()}
                    style={{ color: palette.inkMuted }}
                    className="inline-flex items-center gap-1.5 font-mono text-[12px]"
                  >
                    <GitHubIcon className="h-4 w-4" />
                    {typeof project.stars === "number" && (
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 fill-current opacity-75" />
                        <span>{project.stars}</span>
                      </span>
                    )}
                  </a>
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
                {project.stack.map((tech) => (
                  <span
                    key={tech}
                    style={{
                      borderColor: palette.border,
                      color: palette.inkMuted,
                    }}
                    className="rounded border px-2 py-0.5 font-mono text-[10.5px]"
                  >
                    {tech}
                  </span>
                ))}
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
  onChangeBlogs,
}: {
  blogs: VinitBlog[];
  palette: VinitPalette;
  editable?: boolean;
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
          return (
            <div
              key={blog.id}
              style={{ borderColor: palette.border }}
              className="py-3.5 first:pt-0 last:pb-0"
            >
              <div className="flex w-full items-center justify-between gap-3 py-1">
                <InlineText
                  as="span"
                  value={blog.title}
                  editable={editable}
                  onChange={(title) => updateBlog(blog.id, { title })}
                  style={{ color: palette.ink }}
                  className="flex-1 pr-2 text-[14px] font-medium leading-snug @[640px]:text-[14.5px]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setOpenId((prev) => (prev === blog.id ? null : blog.id))
                  }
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
                    <a
                      href={blog.href}
                      onClick={(e) => e.preventDefault()}
                      style={{ color: palette.ink }}
                      className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                    >
                      <span>Read on Medium</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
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
  onChangeAchievements,
}: {
  achievements: VinitAchievement[];
  palette: VinitPalette;
  editable?: boolean;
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
                  onClick={() =>
                    setOpenId((prev) => (prev === item.id ? null : item.id))
                  }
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
                    {item.certificateUrl && (
                      <a
                        href={item.certificateUrl}
                        onClick={(e) => e.preventDefault()}
                        style={{ color: palette.ink }}
                        className="inline-flex items-center gap-1 hover:underline underline-offset-4"
                      >
                        <span>Certificate</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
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
}: {
  techStack: string[];
  palette: VinitPalette;
}) {
  return (
    <section className="w-full pb-10 @[640px]:pb-12">
      <p style={{ color: palette.inkMuted }} className="mb-5 font-mono text-[15px]">
        <span style={{ color: palette.inkFaint }}>#</span> tech stack
      </p>

      <div className="flex flex-wrap gap-1.5 @[640px]:gap-2.5">
        {techStack.map((item) => (
          <span
            key={item}
            style={{
              borderColor: palette.border,
              color: palette.ink,
              backgroundColor: palette.bg,
            }}
            className="inline-flex items-center whitespace-nowrap rounded-md border px-2 py-1 text-[11px] font-medium leading-none transition-transform duration-150 hover:-translate-y-0.5 @[640px]:px-3 @[640px]:py-1.5 @[640px]:text-[12.5px]"
          >
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}

export function VinitContactSection({
  contact,
  palette,
}: {
  contact: VinitTemplateData["contact"];
  palette: VinitPalette;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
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
            onClick={handleCopy}
            title={copied ? "Copied email!" : "Copy email"}
            style={{ borderColor: palette.border, color: palette.inkMuted }}
            className="flex h-10 w-full cursor-pointer items-center justify-center rounded-lg border transition-colors @[640px]:h-9 @[640px]:w-9"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Mail className="h-4 w-4" strokeWidth={1.8} />
            )}
          </button>
          <a
            href={contact.calHref}
            onClick={(e) => e.preventDefault()}
            title="Book a call"
            style={{ borderColor: palette.border, color: palette.inkMuted }}
            className="flex h-10 w-full items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9"
          >
            <Calendar className="h-4 w-4" strokeWidth={1.8} />
          </a>
          <a
            href={contact.xHref}
            onClick={(e) => e.preventDefault()}
            title="DM on X"
            style={{ borderColor: palette.border, color: palette.inkMuted }}
            className="flex h-10 w-full items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9"
          >
            <XIcon className="h-3.5 w-3.5" />
          </a>
          <a
            href={contact.linkedinHref}
            onClick={(e) => e.preventDefault()}
            title="LinkedIn"
            style={{ borderColor: palette.border }}
            className="flex h-10 w-full items-center justify-center rounded-lg border @[640px]:h-9 @[640px]:w-9"
          >
            <LinkedInIcon className="h-4 w-4" />
          </a>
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
                <Send className="h-2.5 w-2.5 text-emerald-500" />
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
  onChangeFooter,
}: {
  footer: VinitTemplateData["footer"];
  palette: VinitPalette;
  editable?: boolean;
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
          <div className="flex flex-wrap items-center justify-center gap-3.5 @[640px]:justify-start">
            {footer.socials.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => e.preventDefault()}
                title={item.label}
                style={{ color: palette.ink }}
                className="inline-flex h-5 w-5 items-center justify-center opacity-80 hover:opacity-100"
              >
                <SocialPlatformIcon
                  platform={item.platform}
                  className="h-4 w-4"
                />
              </a>
            ))}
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
