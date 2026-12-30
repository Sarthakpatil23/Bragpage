"use client";

import React from "react";
import {
  ArrowUpRight,
  ChevronDown,
  GitMerge,
  GitPullRequest,
  ShieldCheck,
  Star,
} from "lucide-react";
import type { SectionComponentProps } from "@/components/portfolio/registry";
import {
  BlankListPlaceholder,
  ExternalPillLink,
  SectionHeading,
} from "@/components/portfolio/variants/shared";
import type { OssItem } from "@/types/portfolio";

/* -------------------------------------------------------------------------- */
/*  Experience Variants (2)                                                   */
/* -------------------------------------------------------------------------- */

function CompanyMark({
  company,
  logoUrl,
}: {
  company: string;
  logoUrl?: string;
}) {
  if (logoUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={logoUrl}
        alt=""
        aria-hidden="true"
        className="bp-img-frame h-8 w-8 shrink-0 rounded-full object-cover"
      />
    );
  }
  const initial = (company.trim().slice(0, 1) || "C").toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] text-[0.8125rem] font-bold text-[var(--bp-ink-heading)]"
    >
      {initial}
    </span>
  );
}

export function ExperienceAccordionRows({
  props,
  variantOptions,
  layout,
  mode,
}: SectionComponentProps<"experience">) {
  const expandFirst = variantOptions.defaultExpandedFirst !== false;
  const items = props.items ?? [];

  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Experience"} layout={layout} />
        <BlankListPlaceholder
          label="Add your roles and experience in the inspector."
          variant="rows"
        />
      </div>
    );
  }

  return (
    <div>
      <SectionHeading title={props.heading || "Experience"} layout={layout} />

      <div className="divide-y divide-[var(--bp-border)] border-y border-[var(--bp-border)]">
        {(props.items ?? []).map((item, idx) => (
          <details
            key={item.id}
            className="bp-exp-details group"
            open={expandFirst && idx === 0 ? true : undefined}
          >
            <summary className="bp-focus-ring flex cursor-pointer items-center justify-between gap-3 py-3.5 text-start transition-colors hover:bg-[var(--bp-surface)]/50">
              <div className="flex min-w-0 items-center gap-3">
                <CompanyMark company={item.company} logoUrl={item.logoUrl} />
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-[0.9375rem] font-semibold text-[var(--bp-ink-heading)]">
                    {item.company}
                  </span>
                  <span
                    aria-hidden="true"
                    className="text-[0.8125rem] text-[var(--bp-ink-muted)]"
                  >
                    /
                  </span>
                  <span className="truncate text-[0.875rem] text-[var(--bp-ink-secondary)]">
                    {item.role}
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <span className="hidden font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)] @[440px]:inline">
                  {item.period}
                </span>
                <ChevronDown
                  className="bp-exp-chevron h-4 w-4 shrink-0 text-[var(--bp-ink-muted)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </div>
            </summary>

            <div className="pb-4 ps-11 pe-2">
              <p className="mb-2 font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)] @[440px]:hidden">
                {item.period}
                {item.location ? ` · ${item.location}` : ""}
              </p>

              {item.summary && (
                <p className="mb-2.5 max-w-[62ch] text-[0.875rem] leading-[1.6] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
                  {item.summary}
                </p>
              )}

              {(item.bullets ?? []).length > 0 && (
                <ul className="space-y-1.5 text-[0.875rem] leading-[1.55] text-[var(--bp-ink-secondary)]">
                  {item.bullets.map((bullet, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--bp-ink-muted)]"
                      />
                      <span className="min-w-0 break-words">{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}

              {(item.tags ?? []).length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies used">
                  {item.tags!.map((tag, tIdx) => (
                    <li
                      key={`${tag}-${tIdx}`}
                      className="whitespace-nowrap rounded-md border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-0.5 font-mono text-[0.75rem] text-[var(--bp-ink-secondary)]"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

export function ExperienceVerticalTimeline({
  props,
  layout,
  mode,
}: SectionComponentProps<"experience">) {
  const items = props.items ?? [];

  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Experience"} layout={layout} />
        <BlankListPlaceholder
          label="Add your roles and experience in the inspector."
          variant="rows"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading title={props.heading || "Experience"} layout={layout} />

      <ol className="relative space-y-6 border-s border-[var(--bp-border-strong)] ps-6">
        {(props.items ?? []).map((item) => (
          <li key={item.id} className="relative min-w-0">
            <span
              aria-hidden="true"
              className="absolute -start-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bp-accent)] bg-[var(--bp-bg-column)]"
            />

            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 className="text-[0.9375rem] font-semibold leading-[1.3] text-[var(--bp-ink-heading)]">
                {item.role}{" "}
                <span className="font-normal text-[var(--bp-ink-secondary)]">
                  · {item.company}
                </span>
              </h3>
              <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
                {item.period}
              </span>
            </div>

            {item.location && (
              <p className="mt-0.5 text-[0.8125rem] text-[var(--bp-ink-muted)]">
                {item.location}
              </p>
            )}

            {(item.bullets ?? []).length > 0 && (
              <ul className="mt-2.5 space-y-1.5 text-[0.875rem] leading-[1.55] text-[var(--bp-ink-secondary)]">
                {item.bullets.map((bullet, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--bp-ink-muted)]"
                    />
                    <span className="min-w-0 break-words">{bullet}</span>
                  </li>
                ))}
              </ul>
            )}

            {(item.tags ?? []).length > 0 && (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {item.tags!.map((tag, tIdx) => (
                  <li
                    key={`${tag}-${tIdx}`}
                    className="whitespace-nowrap rounded-md border border-[var(--bp-border)] bg-[var(--bp-surface)] px-2 py-0.5 font-mono text-[0.75rem] text-[var(--bp-ink-secondary)]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Projects Variants (3)                                                     */
/* -------------------------------------------------------------------------- */

export function ProjectsVisualCards({
  props,
  variantOptions,
  layout,
  mode,
}: SectionComponentProps<"projects">) {
  const showStack = variantOptions.showStack !== false;
  const items = props.items ?? [];

  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Projects"} layout={layout} />
        <BlankListPlaceholder
          label="Add your projects in the inspector."
          variant="cards"
        />
      </div>
    );
  }

  return (
    <div>
      <SectionHeading title={props.heading || "Projects"} layout={layout} />

      <div className="grid grid-cols-1 gap-4 @[520px]:grid-cols-2">
        {(props.items ?? []).map((project) => (
          <article
            key={project.id}
            className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 transition-colors hover:border-[var(--bp-border-strong)]"
          >
            <div
              className="relative aspect-[16/9] w-full overflow-hidden border-b border-[var(--bp-border)]"
              style={
                project.imageSrc
                  ? undefined
                  : {
                      background: `linear-gradient(135deg, ${
                        project.accentFrom || "#312e81"
                      }, ${project.accentTo || "#0f172a"})`,
                    }
              }
            >
              {project.imageSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={project.imageSrc}
                  alt={project.title}
                  className="bp-img-frame h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-end justify-between p-4">
                  <span className="truncate font-mono text-[0.8125rem] font-semibold text-white/90">
                    {project.title}
                  </span>
                  {project.year && (
                    <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-white/70">
                      {project.year}
                    </span>
                  )}
                </div>
              )}

              {project.badge && (
                <span className="absolute end-2.5 top-2.5 whitespace-nowrap rounded-full border border-white/15 bg-black/55 px-2.5 py-0.5 text-[0.75rem] font-medium text-white backdrop-blur-sm">
                  {project.badge}
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="min-w-0 truncate text-[0.9375rem] font-semibold leading-[1.3] text-[var(--bp-ink-heading)]">
                  {project.title}
                </h3>
                {project.year && (
                  <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
                    {project.year}
                  </span>
                )}
              </div>

              <p className="mt-1.5 line-clamp-3 text-[0.875rem] leading-[1.55] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
                {project.description}
              </p>

              {showStack && (project.stack ?? []).length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {project.stack.slice(0, 5).map((tech, idx) => (
                    <li
                      key={`${tech}-${idx}`}
                      className="whitespace-nowrap rounded-md border border-[var(--bp-border)] bg-[var(--bp-bg-column)] px-2 py-0.5 font-mono text-[0.75rem] text-[var(--bp-ink-secondary)]"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              )}

              {(project.liveHref || project.repoHref) && (
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                  {project.liveHref && (
                    <ExternalPillLink
                      href={project.liveHref}
                      label="Live"
                      compact
                    />
                  )}
                  {project.repoHref && (
                    <ExternalPillLink
                      href={project.repoHref}
                      label="Source"
                      compact
                    />
                  )}
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ProjectsMinimalRows({
  props,
  variantOptions,
  layout,
  mode,
}: SectionComponentProps<"projects">) {
  const showYear = variantOptions.showYear !== false;
  const items = props.items ?? [];

  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading
          title={props.heading || "Projects"}
          layout={layout}
        />
        <BlankListPlaceholder
          label="Add your projects in the inspector."
          variant="rows"
        />
      </div>
    );
  }

  return (
    <div>
      <SectionHeading
        title={props.heading || "Selected Work"}
        layout={layout}
      />

      <ul className="divide-y divide-[var(--bp-border)]">
        {(props.items ?? []).map((project) => {
          const href = project.liveHref || project.repoHref || "#";
          const isExternal = href.startsWith("http");
          return (
            <li key={project.id}>
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="bp-focus-ring group flex items-baseline justify-between gap-4 py-2.5 text-start transition-colors hover:text-[var(--bp-ink-heading)]"
              >
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-[var(--bp-ink-heading)] group-hover:underline group-hover:decoration-[var(--bp-accent)] group-hover:underline-offset-4">
                    <span className="truncate">{project.title}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-[var(--bp-ink-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--bp-ink-heading)]"
                      aria-hidden="true"
                    />
                  </span>
                  {project.description && (
                    <p className="mt-0.5 truncate text-[0.8125rem] leading-[1.45] text-[var(--bp-ink-muted)]">
                      {project.description}
                    </p>
                  )}
                </div>

                {showYear && project.year && (
                  <span className="shrink-0 font-mono text-[0.8125rem] tabular-nums text-[var(--bp-ink-muted)]">
                    {project.year}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ProjectsFeaturedStack({
  props,
  variantOptions,
  layout,
  mode,
}: SectionComponentProps<"projects">) {
  const showStack = variantOptions.showStack !== false;
  const items = props.items ?? [];

  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Projects"} layout={layout} />
        <BlankListPlaceholder
          label="Add your projects in the inspector."
          variant="rows"
        />
      </div>
    );
  }

  return (
    <div>
      <SectionHeading title={props.heading || "Projects"} layout={layout} />

      <div className="space-y-4">
        {(props.items ?? []).map((project) => (
          <article
            key={project.id}
            className="flex flex-col gap-4 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-4 transition-colors hover:border-[var(--bp-border-strong)] @[520px]:flex-row @[520px]:items-center"
          >
            <div
              className="aspect-[16/10] w-full shrink-0 overflow-hidden rounded-lg border border-[var(--bp-border)] @[520px]:w-44"
              style={
                project.imageSrc
                  ? undefined
                  : {
                      background: `linear-gradient(135deg, ${
                        project.accentFrom || "#312e81"
                      }, ${project.accentTo || "#0f172a"})`,
                    }
              }
            >
              {project.imageSrc ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={project.imageSrc}
                  alt={project.title}
                  className="bp-img-frame h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-3 font-mono text-[0.8125rem] font-semibold text-white/85">
                  {project.title}
                </div>
              )}
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="min-w-0 text-[1rem] font-semibold leading-[1.3] text-[var(--bp-ink-heading)]">
                  {project.title}
                </h3>
                {project.year && (
                  <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
                    {project.year}
                  </span>
                )}
              </div>

              <p className="text-[0.875rem] leading-[1.6] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
                {project.description}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                {showStack && (project.stack ?? []).length > 0 && (
                  <ul className="flex flex-wrap gap-1.5">
                    {project.stack.map((tech, idx) => (
                      <li
                        key={`${tech}-${idx}`}
                        className="whitespace-nowrap rounded-md border border-[var(--bp-border)] bg-[var(--bp-bg-column)] px-2 py-0.5 font-mono text-[0.75rem] text-[var(--bp-ink-secondary)]"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex shrink-0 items-center gap-2">
                  {project.liveHref && (
                    <ExternalPillLink
                      href={project.liveHref}
                      label="Live"
                      compact
                    />
                  )}
                  {project.repoHref && (
                    <ExternalPillLink
                      href={project.repoHref}
                      label="Code"
                      compact
                    />
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Open Source (OSS) Variants (2)                                            */
/* -------------------------------------------------------------------------- */

function OssStatusPill({ status }: { status: OssItem["status"] }) {
  if (status === "merged") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[0.75rem] font-medium text-purple-400">
        <GitMerge className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Merged</span>
      </span>
    );
  }
  if (status === "maintainer") {
    return (
      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[0.75rem] font-medium text-sky-400">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Maintainer</span>
      </span>
    );
  }
  return (
    <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[0.75rem] font-medium text-emerald-500">
      <GitPullRequest className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>Open</span>
    </span>
  );
}

export function OssPrLedger({
  props,
  layout,
  mode,
}: SectionComponentProps<"oss">) {
  const items = props.items ?? [];

  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Open Source"} layout={layout} />
        <BlankListPlaceholder
          label="Add your pull requests or repos in the inspector."
          variant="rows"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading title={props.heading || "Open Source"} layout={layout} />

      <ul className="divide-y divide-[var(--bp-border)]">
        {(props.items ?? []).map((item) => {
          const shortRepo = item.repo.includes("/")
            ? item.repo.split("/")[1]
            : item.repo;
          const isExternal = item.href.startsWith("http");

          return (
            <li key={item.id}>
              <a
                href={item.href || "#"}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="bp-focus-ring group flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-[var(--bp-surface)]/45"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[var(--bp-border-strong)] bg-[var(--bp-surface)] font-mono text-[0.75rem] font-semibold text-[var(--bp-ink-heading)]"
                  >
                    {(shortRepo.slice(0, 1) || "O").toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate text-[0.9375rem] font-medium text-[var(--bp-ink-heading)] group-hover:underline group-hover:decoration-[var(--bp-accent)] group-hover:underline-offset-4">
                      {shortRepo}
                    </span>
                    {item.title && (
                      <span className="block truncate text-[0.75rem] text-[var(--bp-ink-muted)]">
                        {item.title}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {item.prNumber && (
                    <span className="font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
                      {item.prNumber}
                    </span>
                  )}
                  <OssStatusPill status={item.status} />
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function OssRepoCards({
  props,
  layout,
  mode,
}: SectionComponentProps<"oss">) {
  const items = props.items ?? [];

  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Open Source"} layout={layout} />
        <BlankListPlaceholder
          label="Add your open-source repositories in the inspector."
          variant="cards"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading title={props.heading || "Open Source"} layout={layout} />

      <div className="grid grid-cols-1 gap-3 @[500px]:grid-cols-2">
        {(props.items ?? []).map((item) => {
          const isExternal = item.href.startsWith("http");
          return (
            <a
              key={item.id}
              href={item.href || "#"}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className="bp-focus-ring group flex min-w-0 flex-col justify-between rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-3.5 transition-colors hover:border-[var(--bp-border-strong)]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-[0.875rem] font-semibold text-[var(--bp-ink-heading)] group-hover:text-[var(--bp-accent)]">
                    {item.repo}
                  </span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--bp-ink-muted)]"
                    aria-hidden="true"
                  />
                </div>
                {item.title && (
                  <p className="line-clamp-2 text-[0.8125rem] leading-[1.5] text-[var(--bp-ink-secondary)]">
                    {item.title}
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--bp-border)] pt-2.5">
                <div className="flex items-center gap-2.5 text-[0.75rem] text-[var(--bp-ink-muted)]">
                  {item.language && (
                    <span className="whitespace-nowrap font-mono">
                      {item.language}
                    </span>
                  )}
                  {typeof item.stars === "number" && (
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Star className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {item.stars.toLocaleString()}
                    </span>
                  )}
                </div>
                <OssStatusPill status={item.status} />
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
