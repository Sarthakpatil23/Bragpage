"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import type { SectionComponentProps } from "@/components/portfolio/registry";
import {
  AvatarVisual,
  SectionHeading,
  SocialIconRow,
} from "@/components/portfolio/variants/shared";

/* -------------------------------------------------------------------------- */
/*  Hero Variants (3)                                                         */
/* -------------------------------------------------------------------------- */

export function HeroInlineAvatar({
  props,
  theme,
}: SectionComponentProps<"hero">) {
  const isDark = theme.mode === "dark";

  return (
    <div className="space-y-5 pt-2">
      <h1 className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[clamp(1.875rem,5cqi,2.5rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--bp-ink-heading)] [text-wrap:balance]">
        <span>{props.greeting}</span>
        <AvatarVisual
          src={props.avatarUrl}
          initials={props.avatarInitials}
          name={props.name}
          shape="rounded"
          size="md"
          className="-rotate-3"
        />
        <span>{props.name}</span>
      </h1>

      <div className="max-w-[65ch] space-y-3 text-[0.9375rem] leading-[1.65] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
        {props.headline && (
          <p className="font-medium text-[var(--bp-ink-heading)]">
            {props.headline}
            {props.location ? ` · ${props.location}` : ""}
          </p>
        )}
        {(props.bio ?? []).map((paragraph, idx) => (
          <p key={idx} className="break-words">
            {paragraph}
          </p>
        ))}
        {props.ctaLabel && (
          <p>
            <a
              href={props.ctaHref || "#contact"}
              className="bp-underline-link bp-focus-ring font-medium text-[var(--bp-ink-heading)]"
            >
              {props.ctaLabel}
            </a>
          </p>
        )}
      </div>

      <SocialIconRow socials={props.socials} isDark={isDark} />
    </div>
  );
}

export function HeroProfileHeader({
  props,
  theme,
}: SectionComponentProps<"hero">) {
  const isDark = theme.mode === "dark";

  return (
    <div className="space-y-5 pt-2">
      <div className="flex items-center gap-4">
        <AvatarVisual
          src={props.avatarUrl}
          initials={props.avatarInitials}
          name={props.name}
          shape="circle"
          size="lg"
        />
        <div className="min-w-0">
          <h1 className="text-[clamp(1.625rem,4.5cqi,2.125rem)] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--bp-ink-heading)] [text-wrap:balance]">
            {props.name}
          </h1>
          <p className="mt-1 font-mono text-[0.8125rem] leading-[1.4] text-[var(--bp-ink-muted)]">
            {props.subline || props.headline}
          </p>
        </div>
      </div>

      <div className="max-w-[65ch] space-y-3 text-[0.9375rem] leading-[1.65] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
        {(props.bio ?? []).map((paragraph, idx) => (
          <p key={idx} className="break-words">
            {paragraph}
          </p>
        ))}
        {props.ctaLabel && (
          <p className="pt-0.5">
            Want to build something together?{" "}
            <a
              href={props.ctaHref || "#contact"}
              className="bp-underline-link bp-focus-ring font-semibold text-[var(--bp-ink-heading)]"
            >
              {props.ctaLabel}
            </a>
            .
          </p>
        )}
      </div>

      <SocialIconRow socials={props.socials} isDark={isDark} />
    </div>
  );
}

export function HeroEditorialSerif({
  props,
  theme,
}: SectionComponentProps<"hero">) {
  const isDark = theme.mode === "dark";

  return (
    <div className="space-y-5 pt-3">
      <AvatarVisual
        src={props.avatarUrl}
        initials={props.avatarInitials}
        name={props.name}
        shape="rounded"
        size="sm"
      />

      <div className="space-y-3">
        <h1 className="bp-serif text-[clamp(2rem,5.5cqi,2.75rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[var(--bp-ink-heading)] [text-wrap:balance]">
          {props.greeting} {props.name}
        </h1>
        <div className="max-w-[62ch] space-y-2.5 text-[0.9375rem] leading-[1.65] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
          {(props.bio ?? []).map((paragraph, idx) => (
            <p key={idx} className="break-words">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        {props.ctaLabel && (
          <a
            href={props.ctaHref || "#projects"}
            className="bp-focus-ring inline-flex items-center gap-1.5 text-[1rem] font-semibold tracking-[-0.01em] text-[var(--bp-ink-heading)] transition-colors hover:text-[var(--bp-accent)]"
          >
            <span>{props.ctaLabel}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        )}
        <SocialIconRow socials={props.socials} isDark={isDark} compact />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  About Variants (2)                                                        */
/* -------------------------------------------------------------------------- */

export function AboutProseStory({
  props,
  layout,
}: SectionComponentProps<"about">) {
  return (
    <div>
      <SectionHeading title={props.heading || "About"} layout={layout} />
      <div className="max-w-[65ch] space-y-3.5 text-[0.9375rem] leading-[1.65] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
        {(props.paragraphs ?? []).map((paragraph, idx) => (
          <p key={idx} className="break-words">
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
}

export function AboutFactsGrid({
  props,
  layout,
}: SectionComponentProps<"about">) {
  return (
    <div className="space-y-4">
      <SectionHeading title={props.heading || "About"} layout={layout} />

      {props.paragraphs?.[0] && (
        <p className="max-w-[65ch] text-[0.9375rem] leading-[1.65] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
          {props.paragraphs[0]}
        </p>
      )}

      {(props.facts ?? []).length > 0 && (
        <dl className="grid grid-cols-1 gap-2.5 @[440px]:grid-cols-3">
          {props.facts.map((fact, idx) => (
            <div
              key={`${fact.label}-${idx}`}
              className="min-w-0 rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/70 px-3.5 py-3"
            >
              <dt className="font-mono text-[0.75rem] uppercase tracking-[0.05em] text-[var(--bp-ink-muted)]">
                {fact.label}
              </dt>
              <dd className="mt-1 truncate text-[0.875rem] font-semibold text-[var(--bp-ink-heading)]">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
