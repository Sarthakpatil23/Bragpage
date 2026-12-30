"use client";

import React from "react";
import { Image as ImageIcon } from "lucide-react";
import type { SectionComponentProps } from "@/components/portfolio/registry";

const HEIGHT_CLASS: Record<"sm" | "md" | "lg", string> = {
  sm: "h-36 @[520px]:h-44",
  md: "h-44 @[520px]:h-56",
  lg: "h-52 @[520px]:h-64",
};

function BlankHeaderFrame({
  heightCls,
  softEdge = false,
}: {
  heightCls: string;
  softEdge?: boolean;
}) {
  return (
    <div
      className={`flex w-full flex-col items-center justify-center gap-1.5 border border-dashed border-[var(--bp-border-strong)] bg-[var(--bp-surface)]/35 text-[var(--bp-ink-muted)] ${
        softEdge ? "rounded-2xl" : "rounded-xl"
      } ${heightCls}`}
    >
      <ImageIcon className="h-4 w-4 opacity-70" aria-hidden="true" />
      <span className="text-[0.8125rem]">
        Add a header cover image URL in the inspector
      </span>
    </div>
  );
}

/**
 * Himanshu-style wide cover banner with a smooth bottom fade dissolving into
 * the column surface directly above Hero.
 */
export function HeaderFadeBanner({
  props,
  mode,
}: SectionComponentProps<"header">) {
  const heightCls = HEIGHT_CLASS[props.height ?? "md"];
  const hasImage = Boolean(props.imageUrl?.trim());

  if (!hasImage) {
    if (mode === "public") return null;
    return (
      <figure className="pb-4">
        <BlankHeaderFrame heightCls={heightCls} />
      </figure>
    );
  }

  return (
    <figure className="pb-4">
      <div className={`relative w-full overflow-hidden rounded-xl ${heightCls}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={props.imageUrl}
          alt={props.alt || ""}
          className="h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
          style={{
            background:
              "linear-gradient(to top, var(--bp-bg-column) 0%, transparent 100%)",
          }}
        />
      </div>
      {props.caption && (
        <figcaption className="mt-1.5 text-end font-mono text-[0.75rem] text-[var(--bp-ink-muted)]">
          {props.caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Palak-style scenic cover banner with softly feathered edges on all 4 sides.
 */
export function HeaderSoftEdge({
  props,
  mode,
}: SectionComponentProps<"header">) {
  const heightCls = HEIGHT_CLASS[props.height ?? "md"];
  const hasImage = Boolean(props.imageUrl?.trim());

  if (!hasImage) {
    if (mode === "public") return null;
    return (
      <figure className="pb-5">
        <BlankHeaderFrame heightCls={heightCls} softEdge />
      </figure>
    );
  }

  return (
    <figure className="pb-5">
      <div
        className={`relative w-full overflow-hidden ${heightCls}`}
        style={{
          maskImage:
            "radial-gradient(ellipse 92% 86% at 50% 50%, #000 66%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 92% 86% at 50% 50%, #000 66%, transparent 100%)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={props.imageUrl}
          alt={props.alt || ""}
          className="h-full w-full object-cover"
        />
      </div>
      {props.caption && (
        <figcaption className="mt-1 text-center font-mono text-[0.75rem] text-[var(--bp-ink-muted)]">
          {props.caption}
        </figcaption>
      )}
    </figure>
  );
}

/**
 * Crisp framed cover banner with pure 1px image outline.
 */
export function HeaderFramedCover({
  props,
  mode,
}: SectionComponentProps<"header">) {
  const heightCls = HEIGHT_CLASS[props.height ?? "md"];
  const hasImage = Boolean(props.imageUrl?.trim());

  if (!hasImage) {
    if (mode === "public") return null;
    return (
      <figure className="pb-5">
        <BlankHeaderFrame heightCls={heightCls} />
      </figure>
    );
  }

  return (
    <figure className="pb-5">
      <div
        className={`bp-img-frame relative w-full overflow-hidden rounded-xl ${heightCls}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={props.imageUrl}
          alt={props.alt || ""}
          className="h-full w-full object-cover"
        />
      </div>
      {props.caption && (
        <figcaption className="mt-2 text-end font-mono text-[0.75rem] text-[var(--bp-ink-muted)]">
          {props.caption}
        </figcaption>
      )}
    </figure>
  );
}
