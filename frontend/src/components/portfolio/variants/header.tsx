"use client";

import React from "react";
import type { SectionComponentProps } from "@/components/portfolio/registry";

const HEIGHT_CLASS: Record<"sm" | "md" | "lg", string> = {
  sm: "h-36 @[520px]:h-44",
  md: "h-44 @[520px]:h-56",
  lg: "h-52 @[520px]:h-64",
};

/**
 * Built-in atmospheric cover backdrop rendered when no custom imageUrl is set.
 * Pure SVG/CSS (zero external assets, adapts to light & dark modes).
 */
function AtmosphericCoverArt({
  isDark,
  accentFrom,
  accentTo,
}: {
  isDark: boolean;
  accentFrom?: string;
  accentTo?: string;
}) {
  const from = accentFrom || (isDark ? "#1a1c29" : "#dbeafe");
  const to = accentTo || (isDark ? "#0d0d11" : "#fce7f3");

  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
      }}
    >
      <svg
        viewBox="0 0 800 260"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient id="bp-hdr-glow" cx="52%" cy="32%" r="55%">
            <stop
              offset="0%"
              stopColor={isDark ? "#818cf8" : "#ffffff"}
              stopOpacity={isDark ? "0.28" : "0.75"}
            />
            <stop
              offset="100%"
              stopColor={isDark ? "#09090b" : "#f8fafc"}
              stopOpacity="0"
            />
          </radialGradient>
        </defs>
        <rect width="800" height="260" fill="url(#bp-hdr-glow)" />
        {/* Layered minimal horizon silhouettes */}
        <path
          d="M0 190 Q160 142 320 176 T640 160 T800 178 L800 260 L0 260 Z"
          fill={isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.08)"}
        />
        <path
          d="M0 212 Q210 178 410 202 T800 194 L800 260 L0 260 Z"
          fill={isDark ? "rgba(255,255,255,0.09)" : "rgba(15,23,42,0.12)"}
        />
        <circle
          cx="430"
          cy="86"
          r={isDark ? "4.5" : "22"}
          fill={isDark ? "#f87171" : "#ffffff"}
          fillOpacity={isDark ? "0.85" : "0.65"}
        />
      </svg>
    </div>
  );
}

function CoverMedia({
  imageUrl,
  alt,
  isDark,
  accentFrom,
  accentTo,
}: {
  imageUrl?: string;
  alt?: string;
  isDark: boolean;
  accentFrom?: string;
  accentTo?: string;
}) {
  if (imageUrl && imageUrl.trim()) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={imageUrl}
        alt={alt || ""}
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <AtmosphericCoverArt
      isDark={isDark}
      accentFrom={accentFrom}
      accentTo={accentTo}
    />
  );
}

/**
 * Himanshu-style wide atmospheric cover banner with a smooth bottom fade
 * dissolving cleanly into the page canvas right above Hero / About.
 */
export function HeaderFadeBanner({
  props,
  theme,
}: SectionComponentProps<"header">) {
  const isDark = theme.mode === "dark";
  const heightCls = HEIGHT_CLASS[props.height ?? "md"];

  return (
    <figure className="pb-4">
      <div
        className={`relative w-full overflow-hidden rounded-xl ${heightCls}`}
      >
        <CoverMedia
          imageUrl={props.imageUrl}
          alt={props.alt}
          isDark={isDark}
          accentFrom={props.accentFrom}
          accentTo={props.accentTo}
        />
        {/* Bottom dissolve gradient into column surface */}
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
 * Palak-style scenic cover banner with softly feathered edges on all 4 sides
 * so artwork floats organically above the centered intro.
 */
export function HeaderSoftEdge({
  props,
  theme,
}: SectionComponentProps<"header">) {
  const isDark = theme.mode === "dark";
  const heightCls = HEIGHT_CLASS[props.height ?? "md"];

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
        <CoverMedia
          imageUrl={props.imageUrl}
          alt={props.alt}
          isDark={isDark}
          accentFrom={props.accentFrom}
          accentTo={props.accentTo}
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
 * Crisp framed cover banner with pure 1px image outline and optional corner caption.
 */
export function HeaderFramedCover({
  props,
  theme,
}: SectionComponentProps<"header">) {
  const isDark = theme.mode === "dark";
  const heightCls = HEIGHT_CLASS[props.height ?? "md"];

  return (
    <figure className="pb-5">
      <div
        className={`bp-img-frame relative w-full overflow-hidden rounded-xl ${heightCls}`}
      >
        <CoverMedia
          imageUrl={props.imageUrl}
          alt={props.alt}
          isDark={isDark}
          accentFrom={props.accentFrom}
          accentTo={props.accentTo}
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
