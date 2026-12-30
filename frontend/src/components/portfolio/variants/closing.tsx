"use client";

import React from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import type { SectionComponentProps } from "@/components/portfolio/registry";
import {
  CopyEmailButton,
  SectionHeading,
  SocialIconRow,
} from "@/components/portfolio/variants/shared";

/* -------------------------------------------------------------------------- */
/*  Contact Variants (2)                                                      */
/* -------------------------------------------------------------------------- */

export function ContactSocialCta({
  props,
  theme,
  layout,
  mode,
}: SectionComponentProps<"contact">) {
  const isDark = theme.mode === "dark";
  const hasAny =
    Boolean(props.body?.trim()) ||
    Boolean(props.email?.trim()) ||
    Boolean(props.availability?.trim()) ||
    (props.socials ?? []).length > 0;

  if (!hasAny && mode === "public") return null;

  const ctaHref = props.ctaHref || (props.email ? `mailto:${props.email}` : "");
  const isExternal = ctaHref.startsWith("http");

  return (
    <div className="rounded-xl border border-[var(--bp-border)] bg-[var(--bp-surface)]/55 p-5">
      <SectionHeading title={props.heading || "Contact"} layout={layout} />

      {props.body?.trim() ? (
        <p className="max-w-[60ch] text-[0.9375rem] leading-[1.6] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
          {props.body}
        </p>
      ) : mode === "editor" ? (
        <p className="text-[0.875rem] text-[var(--bp-ink-muted)]/55">
          Add your email, availability note, and social links in the inspector…
        </p>
      ) : null}

      {props.availability?.trim() && (
        <p className="mt-2.5 inline-flex items-center gap-2 text-[0.8125rem] font-medium text-[var(--bp-ink)]">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-emerald-500"
          />
          <span>{props.availability}</span>
        </p>
      )}

      {(ctaHref || props.email?.trim()) && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {ctaHref && (
            <a
              href={ctaHref}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className="bp-focus-ring inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-transparent bg-[var(--bp-ink-heading)] px-4 py-2 text-[0.875rem] font-semibold text-[var(--bp-bg-outer)] transition-opacity hover:opacity-90"
            >
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">
                {props.ctaLabel || "Email me"}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          )}

          {props.email?.trim() && <CopyEmailButton email={props.email} />}
        </div>
      )}

      {(props.socials ?? []).length > 0 && (
        <div className="mt-4 border-t border-[var(--bp-border)] pt-3.5">
          <SocialIconRow socials={props.socials} isDark={isDark} />
        </div>
      )}
    </div>
  );
}

export function ContactMinimalInline({
  props,
  layout,
  mode,
}: SectionComponentProps<"contact">) {
  const hasAny = Boolean(props.body?.trim()) || Boolean(props.email?.trim());
  if (!hasAny && mode === "public") return null;

  return (
    <div className="flex flex-col gap-3 @[480px]:flex-row @[480px]:items-center @[480px]:justify-between">
      <div className="min-w-0">
        <h2
          className={
            layout.architectureId === "editorial-rails"
              ? "bp-serif text-[1.25rem] font-bold leading-[1.25] text-[var(--bp-ink-heading)]"
              : "text-[1rem] font-semibold leading-[1.3] text-[var(--bp-ink-heading)]"
          }
        >
          {props.heading || "Contact"}
        </h2>
        <p className="mt-1 max-w-[54ch] text-[0.875rem] leading-[1.55] text-[var(--bp-ink-secondary)] [text-wrap:pretty]">
          {props.body?.trim()
            ? props.body
            : mode === "editor"
              ? "Add a short contact note and email in the inspector…"
              : ""}
        </p>
      </div>

      {props.email?.trim() && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <CopyEmailButton email={props.email} />
          <a
            href={`mailto:${props.email}`}
            className="bp-focus-ring inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-transparent bg-[var(--bp-ink-heading)] px-3.5 py-1.5 text-[0.8125rem] font-semibold text-[var(--bp-bg-outer)] transition-opacity hover:opacity-90"
          >
            <span className="whitespace-nowrap">
              {props.ctaLabel || "Email me"}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Footer Variants (2)                                                       */
/* -------------------------------------------------------------------------- */

export function FooterMinimalBar({
  props,
  mode,
}: SectionComponentProps<"footer">) {
  const hasAny =
    Boolean(props.leftText?.trim()) ||
    Boolean(props.rightText?.trim()) ||
    props.showBuiltWith === true;

  if (!hasAny && mode === "public") return null;

  return (
    <footer className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[0.8125rem] text-[var(--bp-ink-muted)]">
      <span>
        {props.leftText?.trim() ||
          (mode === "editor" ? "Add footer text in the inspector…" : "")}
      </span>
      <span className="inline-flex items-center gap-2">
        {props.rightText?.trim() && <span>{props.rightText}</span>}
        {props.showBuiltWith && (
          <span className="font-mono text-[0.75rem] opacity-80">
            · Built with Bragpage
          </span>
        )}
      </span>
    </footer>
  );
}

export function FooterCenteredNote({
  props,
  mode,
}: SectionComponentProps<"footer">) {
  const parts = [
    props.leftText?.trim(),
    props.rightText?.trim(),
    props.showBuiltWith ? "Bragpage" : "",
  ].filter(Boolean);

  if (parts.length === 0 && mode === "public") return null;

  return (
    <footer className="pt-2 text-center text-[0.8125rem] text-[var(--bp-ink-muted)]">
      <p>
        {parts.length > 0
          ? parts.join(" · ")
          : mode === "editor"
            ? "Add a closing note in the inspector…"
            : ""}
      </p>
    </footer>
  );
}
