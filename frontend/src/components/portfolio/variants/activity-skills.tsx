"use client";

import React, { useMemo, useState } from "react";
import type { SectionComponentProps } from "@/components/portfolio/registry";
import { TechStackIcon } from "@/components/portfolio/vinit/tech-icons";
import {
  BlankListPlaceholder,
  SectionHeading,
} from "@/components/portfolio/variants/shared";
import type { ActivityDayCell } from "@/templates/vinit-developer";

function buildEmptyActivityWeeks(numWeeks = 52): ActivityDayCell[][] {
  return Array.from({ length: numWeeks }, (_, w) =>
    Array.from({ length: 7 }, (__, d) => ({
      date: `${w}-${d}`,
      count: 0,
      level: 0 as const,
    }))
  );
}

const MONTH_LABELS = [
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

function getHeatmapCellColor(
  level: 0 | 1 | 2 | 3 | 4,
  source: "github" | "leetcode",
  isDark: boolean
): string {
  if (source === "leetcode") {
    const lightRamp = ["#ebedf0", "#fde68a", "#fbbf24", "#f59e0b", "#d97706"];
    const darkRamp = ["#1f242c", "#422006", "#78350f", "#d97706", "#fbbf24"];
    return (isDark ? darkRamp : lightRamp)[level];
  }
  const lightRamp = ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"];
  const darkRamp = ["#1f242c", "#0e4429", "#006d32", "#26a641", "#39d353"];
  return (isDark ? darkRamp : lightRamp)[level];
}

/* -------------------------------------------------------------------------- */
/*  Activity Variants (2)                                                     */
/* -------------------------------------------------------------------------- */

export function ActivityDualHeatmap({
  props,
  theme,
  layout,
  mode,
}: SectionComponentProps<"activity">) {
  const [source, setSource] = useState<"github" | "leetcode">("github");
  const isDark = theme.mode === "dark";

  const emptyWeeks = useMemo(() => buildEmptyActivityWeeks(52), []);
  const hasGithub = Boolean(props.githubWeeks && props.githubWeeks.length > 0);
  const hasLeetcode = Boolean(
    props.leetcodeWeeks && props.leetcodeWeeks.length > 0
  );

  if (!hasGithub && !hasLeetcode && mode === "public") return null;

  const isConnected = source === "github" ? hasGithub : hasLeetcode;
  const weeks =
    source === "github"
      ? hasGithub
        ? props.githubWeeks!
        : emptyWeeks
      : hasLeetcode
        ? props.leetcodeWeeks!
        : emptyWeeks;

  const total =
    source === "github" ? props.githubTotal ?? 0 : props.leetcodeTotal ?? 0;

  return (
    <div>
      <SectionHeading
        title={props.heading || "Activity"}
        layout={layout}
        eyebrow="# activity"
        trailing={
          <div
            className="inline-flex items-center gap-1.5 font-mono text-[0.75rem]"
            role="group"
            aria-label="Activity source"
          >
            <button
              type="button"
              onClick={() => setSource("github")}
              aria-pressed={source === "github"}
              className={`bp-focus-ring rounded px-1.5 py-0.5 transition-colors ${
                source === "github"
                  ? "font-semibold text-[var(--bp-ink-heading)] underline decoration-[var(--bp-accent)] underline-offset-4"
                  : "text-[var(--bp-ink-muted)] hover:text-[var(--bp-ink-heading)]"
              }`}
            >
              github
            </button>
            <span aria-hidden="true" className="text-[var(--bp-ink-muted)]">
              /
            </span>
            <button
              type="button"
              onClick={() => setSource("leetcode")}
              aria-pressed={source === "leetcode"}
              className={`bp-focus-ring rounded px-1.5 py-0.5 transition-colors ${
                source === "leetcode"
                  ? "font-semibold text-[var(--bp-ink-heading)] underline decoration-[var(--bp-accent)] underline-offset-4"
                  : "text-[var(--bp-ink-muted)] hover:text-[var(--bp-ink-heading)]"
              }`}
            >
              leetcode
            </button>
          </div>
        }
      />

      <div
        tabIndex={0}
        role="region"
        aria-label={`${source === "github" ? "GitHub" : "LeetCode"} contribution calendar`}
        className="bp-focus-ring overflow-x-auto rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/50 p-3.5"
      >
        <div className="min-w-[540px]">
          <div
            className="mb-1.5 grid font-mono text-[0.6875rem] tracking-[0.04em] text-[var(--bp-ink-muted)]"
            style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))" }}
            aria-hidden="true"
          >
            {MONTH_LABELS.map((month) => (
              <span key={month}>{month}</span>
            ))}
          </div>

          <div className="flex gap-[3px]" aria-hidden="true">
            {weeks.slice(-52).map((col, wIdx) => (
              <div key={wIdx} className="flex flex-1 flex-col gap-[3px]">
                {col.slice(0, 7).map((cell, dIdx) => (
                  <span
                    key={`${wIdx}-${dIdx}`}
                    title={`${cell.date}: ${cell.count} ${
                      source === "github" ? "contributions" : "submissions"
                    }`}
                    className="aspect-square w-full rounded-[2px]"
                    style={{
                      backgroundColor: getHeatmapCellColor(
                        cell.level,
                        source,
                        isDark
                      ),
                    }}
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[0.75rem] text-[var(--bp-ink-muted)]">
            {isConnected ? (
              <span className="tabular-nums">
                <strong className="font-semibold text-[var(--bp-ink-heading)]">
                  {total.toLocaleString()}
                </strong>{" "}
                {source === "github" ? "CONTRIBUTIONS" : "SUBMISSIONS"}
                {props.yearLabel ? ` · ${props.yearLabel}` : ""}
              </span>
            ) : (
              <span>
                Connect your {source === "github" ? "GitHub" : "LeetCode"}{" "}
                username in the inspector to load live activity
              </span>
            )}
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              <span>LESS</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  className="h-2.5 w-2.5 rounded-[2px]"
                  style={{
                    backgroundColor: getHeatmapCellColor(lvl, source, isDark),
                  }}
                />
              ))}
              <span>MORE</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ActivityCompactStats({
  props,
  theme,
  layout,
  mode,
}: SectionComponentProps<"activity">) {
  const isDark = theme.mode === "dark";
  const hasAny =
    Boolean(props.githubUsername) ||
    Boolean(props.leetcodeUsername) ||
    (props.githubTotal ?? 0) > 0 ||
    (props.leetcodeTotal ?? 0) > 0;

  const sparkWeeks = useMemo(() => {
    const base =
      props.githubWeeks && props.githubWeeks.length > 0
        ? props.githubWeeks
        : buildEmptyActivityWeeks(20);
    return base.slice(-20);
  }, [props.githubWeeks]);

  if (!hasAny && mode === "public") return null;

  return (
    <div>
      <SectionHeading title={props.heading || "Activity"} layout={layout} />

      <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-4">
        <div className="grid grid-cols-1 gap-3 @[440px]:grid-cols-3">
          <div className="min-w-0">
            <p className="font-mono text-[0.75rem] uppercase tracking-[0.05em] text-[var(--bp-ink-muted)]">
              GitHub
            </p>
            <p className="mt-1 font-mono text-[1.25rem] font-bold tabular-nums text-[var(--bp-ink-heading)]">
              {(props.githubTotal ?? 0).toLocaleString()}
            </p>
            <p className="text-[0.75rem] text-[var(--bp-ink-muted)]">
              contributions
            </p>
          </div>

          <div className="min-w-0">
            <p className="font-mono text-[0.75rem] uppercase tracking-[0.05em] text-[var(--bp-ink-muted)]">
              LeetCode
            </p>
            <p className="mt-1 font-mono text-[1.25rem] font-bold tabular-nums text-[var(--bp-ink-heading)]">
              {(props.leetcodeTotal ?? 0).toLocaleString()}
            </p>
            <p className="text-[0.75rem] text-[var(--bp-ink-muted)]">
              submissions
            </p>
          </div>

          <div className="flex min-w-0 flex-col justify-between">
            <p className="font-mono text-[0.75rem] uppercase tracking-[0.05em] text-[var(--bp-ink-muted)]">
              Recent Rhythm
            </p>
            <div className="mt-2 flex gap-[2px]" aria-hidden="true">
              {sparkWeeks.map((col, wIdx) => (
                <div key={wIdx} className="flex flex-1 flex-col gap-[2px]">
                  {col.slice(0, 5).map((cell, dIdx) => (
                    <span
                      key={`${wIdx}-${dIdx}`}
                      className="aspect-square w-full rounded-[1.5px]"
                      style={{
                        backgroundColor: getHeatmapCellColor(
                          cell.level,
                          "github",
                          isDark
                        ),
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Skills / Tech Stack Variants (2)                                          */
/* -------------------------------------------------------------------------- */

export function SkillsIconPills({
  props,
  theme,
  layout,
  mode,
}: SectionComponentProps<"skills">) {
  const isDark = theme.mode === "dark";
  const items = props.items ?? [];

  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Tech Stack"} layout={layout} />
        <BlankListPlaceholder
          label="Add your languages, frameworks, and tools in the inspector."
          variant="pills"
        />
      </div>
    );
  }

  return (
    <div>
      <SectionHeading title={props.heading || "Tech Stack"} layout={layout} />

      <ul className="flex flex-wrap gap-2">
        {(props.items ?? []).map((skill, idx) => (
          <li
            key={`${skill}-${idx}`}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--bp-border)] bg-[var(--bp-surface)]/75 px-3 py-1.5 text-[0.8125rem] font-medium text-[var(--bp-ink)]"
          >
            <TechStackIcon
              name={skill}
              isDark={isDark}
              className="h-3.5 w-3.5 shrink-0"
            />
            <span>{skill}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SkillsGroupedMatrix({
  props,
  theme,
  layout,
  mode,
}: SectionComponentProps<"skills">) {
  const isDark = theme.mode === "dark";
  const groups =
    props.groups && props.groups.length > 0
      ? props.groups
      : (props.items ?? []).length > 0
        ? [{ category: "Core Stack", items: props.items ?? [] }]
        : [];

  if (groups.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Tech Stack"} layout={layout} />
        <BlankListPlaceholder
          label="Add your skills in the inspector."
          variant="pills"
        />
      </div>
    );
  }

  return (
    <div>
      <SectionHeading title={props.heading || "Tech Stack"} layout={layout} />

      <div className="divide-y divide-[var(--bp-border)] rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/45">
        {groups.map((group, gIdx) => (
          <div
            key={`${group.category}-${gIdx}`}
            className="flex flex-col gap-2.5 px-4 py-3 @[480px]:flex-row @[480px]:items-center"
          >
            <h3 className="w-36 shrink-0 font-mono text-[0.75rem] font-semibold uppercase tracking-[0.05em] text-[var(--bp-ink-muted)]">
              {group.category}
            </h3>
            <ul className="flex min-w-0 flex-1 flex-wrap gap-1.5">
              {group.items.map((skill, sIdx) => (
                <li
                  key={`${skill}-${sIdx}`}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--bp-border)] bg-[var(--bp-bg-column)] px-2.5 py-1 text-[0.8125rem] font-medium text-[var(--bp-ink)]"
                >
                  <TechStackIcon
                    name={skill}
                    isDark={isDark}
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span>{skill}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
