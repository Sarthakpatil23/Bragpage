"use client";

import React from "react";
import { ArrowUpRight, Award, GraduationCap } from "lucide-react";
import type { SectionComponentProps } from "@/components/portfolio/registry";
import {
  BlankListPlaceholder,
  ExternalPillLink,
  SectionHeading,
} from "@/components/portfolio/variants/shared";

/* -------------------------------------------------------------------------- */
/*  Blogs / Writing Variants (2)                                              */
/* -------------------------------------------------------------------------- */

export function BlogsArticleList({
  props,
  layout,
  mode,
}: SectionComponentProps<"blogs">) {
  const items = props.items ?? [];
  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Writing"} layout={layout} />
        <BlankListPlaceholder
          label="Add your articles or notes in the inspector."
          variant="rows"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading title={props.heading || "Writing"} layout={layout} />

      <ul className="divide-y divide-[var(--bp-border)]">
        {(props.items ?? []).map((post) => {
          const isExternal = post.href.startsWith("http");
          return (
            <li key={post.id}>
              <a
                href={post.href || "#"}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="bp-focus-ring group flex flex-col gap-1 py-3.5 text-start transition-colors @[480px]:flex-row @[480px]:items-baseline @[480px]:justify-between @[480px]:gap-4"
              >
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold leading-[1.35] text-[var(--bp-ink-heading)] group-hover:underline group-hover:decoration-[var(--bp-accent)] group-hover:underline-offset-4">
                    <span className="break-words">{post.title}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-[var(--bp-ink-muted)]"
                      aria-hidden="true"
                    />
                  </span>
                  {post.description && (
                    <p className="mt-1 line-clamp-2 max-w-[62ch] text-[0.875rem] leading-[1.55] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
                      {post.description}
                    </p>
                  )}
                </div>

                <span className="shrink-0 whitespace-nowrap font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
                  {[post.date, post.readTime].filter(Boolean).join(" · ")}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function BlogsEditorialCards({
  props,
  layout,
  mode,
}: SectionComponentProps<"blogs">) {
  const items = props.items ?? [];
  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Writing"} layout={layout} />
        <BlankListPlaceholder
          label="Add your articles or notes in the inspector."
          variant="cards"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading title={props.heading || "Writing"} layout={layout} />

      <div className="grid grid-cols-1 gap-3.5 @[520px]:grid-cols-2">
        {(props.items ?? []).map((post) => {
          const isExternal = post.href.startsWith("http");
          return (
            <a
              key={post.id}
              href={post.href || "#"}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className="bp-focus-ring group flex min-w-0 flex-col justify-between rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-4 transition-colors hover:border-[var(--bp-border-strong)]"
            >
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  {post.tag ? (
                    <span className="whitespace-nowrap rounded-md border border-[var(--bp-border)] bg-[var(--bp-bg-column)] px-2 py-0.5 font-mono text-[0.75rem] text-[var(--bp-ink-secondary)]">
                      {post.tag}
                    </span>
                  ) : (
                    <span />
                  )}
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 text-[var(--bp-ink-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--bp-ink-heading)]"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="text-[0.9375rem] font-semibold leading-[1.35] text-[var(--bp-ink-heading)] [text-wrap:balance]">
                  {post.title}
                </h3>

                {post.description && (
                  <p className="mt-1.5 line-clamp-3 text-[0.8125rem] leading-[1.55] text-[var(--bp-ink-secondary)]">
                    {post.description}
                  </p>
                )}
              </div>

              <p className="mt-4 font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
                {[post.date, post.readTime].filter(Boolean).join(" · ")}
              </p>
            </a>
          );
        })}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Achievements Variants (2)                                                 */
/* -------------------------------------------------------------------------- */

export function AchievementsAwardCards({
  props,
  layout,
  mode,
}: SectionComponentProps<"achievements">) {
  const items = props.items ?? [];
  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading
          title={props.heading || "Achievements"}
          layout={layout}
        />
        <BlankListPlaceholder
          label="Add awards, hackathon wins, or honors in the inspector."
          variant="rows"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading
        title={props.heading || "Achievements"}
        layout={layout}
      />

      <div className="space-y-3">
        {(props.items ?? []).map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--bp-border-strong)] bg-[var(--bp-bg-column)] px-2.5 py-0.5 text-[0.75rem] font-semibold text-[var(--bp-ink-heading)]">
                <Award
                  className="h-3.5 w-3.5 shrink-0 text-[var(--bp-accent)]"
                  aria-hidden="true"
                />
                <span>{item.award}</span>
              </span>

              <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
                {[item.location, item.year].filter(Boolean).join(" · ")}
              </span>
            </div>

            <h3 className="mt-2.5 text-[0.9375rem] font-semibold leading-[1.35] text-[var(--bp-ink-heading)]">
              {item.title}
            </h3>

            {item.highlight && (
              <p className="mt-0.5 text-[0.8125rem] font-medium text-[var(--bp-ink-secondary)]">
                {item.highlight}
              </p>
            )}

            {item.description && (
              <p className="mt-1.5 max-w-[62ch] text-[0.875rem] leading-[1.55] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
                {item.description}
              </p>
            )}

            {item.certificateUrl && (
              <div className="mt-3">
                <ExternalPillLink
                  href={item.certificateUrl}
                  label="Credential"
                  compact
                />
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export function AchievementsCompactHonors({
  props,
  layout,
  mode,
}: SectionComponentProps<"achievements">) {
  const items = props.items ?? [];
  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading
          title={props.heading || "Achievements"}
          layout={layout}
        />
        <BlankListPlaceholder
          label="Add awards or honors in the inspector."
          variant="rows"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading
        title={props.heading || "Achievements"}
        layout={layout}
      />

      <ul className="divide-y divide-[var(--bp-border)]">
        {(props.items ?? []).map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5"
          >
            <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="shrink-0 whitespace-nowrap font-mono text-[0.75rem] font-semibold text-[var(--bp-accent)]">
                {item.award}
              </span>
              <span className="min-w-0 text-[0.9375rem] font-medium text-[var(--bp-ink-heading)]">
                {item.title}
              </span>
            </div>
            <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
              {item.year}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Education Variants (2)                                                    */
/* -------------------------------------------------------------------------- */

export function EducationAcademicRows({
  props,
  layout,
  mode,
}: SectionComponentProps<"education">) {
  const items = props.items ?? [];
  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Education"} layout={layout} />
        <BlankListPlaceholder
          label="Add your university or degrees in the inspector."
          variant="rows"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading title={props.heading || "Education"} layout={layout} />

      <div className="space-y-3">
        {(props.items ?? []).map((item) => (
          <article
            key={item.id}
            className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <span
                  aria-hidden="true"
                  className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--bp-border-strong)] bg-[var(--bp-bg-column)] text-[var(--bp-ink-secondary)]"
                >
                  <GraduationCap className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[0.9375rem] font-semibold leading-[1.3] text-[var(--bp-ink-heading)]">
                    {item.institution}
                  </h3>
                  <p className="mt-0.5 text-[0.875rem] text-[var(--bp-ink-secondary)]">
                    {item.degree}
                    {item.grade ? ` · ${item.grade}` : ""}
                  </p>
                </div>
              </div>

              <span className="shrink-0 whitespace-nowrap font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
                {item.period}
              </span>
            </div>

            {(item.highlights ?? []).length > 0 && (
              <ul className="mt-2.5 space-y-1 ps-11 text-[0.8125rem] leading-[1.55] text-[var(--bp-ink-muted)]">
                {item.highlights!.map((line, idx) => (
                  <li key={idx} className="break-words">
                    {line}
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export function EducationMinimalLine({
  props,
  layout,
  mode,
}: SectionComponentProps<"education">) {
  const items = props.items ?? [];
  if (items.length === 0) {
    if (mode === "public") return null;
    return (
      <div>
        <SectionHeading title={props.heading || "Education"} layout={layout} />
        <BlankListPlaceholder
          label="Add your education in the inspector."
          variant="rows"
        />
      </div>
    );
  }
  return (
    <div>
      <SectionHeading title={props.heading || "Education"} layout={layout} />

      <ul className="space-y-2">
        {(props.items ?? []).map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-[0.9375rem]"
          >
            <span className="min-w-0 text-[var(--bp-ink-heading)]">
              <strong className="font-semibold">{item.degree}</strong>{" "}
              <span className="text-[var(--bp-ink-secondary)]">
                — {item.institution}
              </span>
            </span>
            <span className="shrink-0 font-mono text-[0.75rem] tabular-nums text-[var(--bp-ink-muted)]">
              {item.period}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
