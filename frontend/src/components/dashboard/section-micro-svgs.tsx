import React from "react";
import type { SectionType } from "@/types/portfolio";

interface MicroIconProps {
  active?: boolean;
  className?: string;
}

/**
 * Hand-crafted 16x16 pixel-grid section micro-SVGs (designed at native 16px).
 * Follows better-ui/icons.md:
 * - Native 16x16 grid for razor-sharp edges at 16px render size
 * - Pure currentColor + non-scaling-stroke
 * - Outline by default, subtle inner fill when active
 */
export function SectionMicroSvg({
  type,
  active = false,
  className = "h-4 w-4 shrink-0",
}: { type: SectionType } & MicroIconProps) {
  const fillOpacity = active ? 0.16 : 0;
  const strokeWidth = active ? 1.6 : 1.4;

  switch (type) {
    case "header":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <rect
            x="1.5"
            y="3"
            width="13"
            height="10"
            rx="2"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="5.25"
            cy="6.25"
            r="1.15"
            fill="currentColor"
            fillOpacity={active ? 0.95 : 0.65}
          />
          <path
            d="M2.25 11.25L6.25 8.5l3 2 2.25-1.5 2.25 2.25"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "projects":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <rect
            x="1.75"
            y="2.5"
            width="5.25"
            height="11"
            rx="1.5"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="9"
            y="2.5"
            width="5.25"
            height="5"
            rx="1.5"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="9"
            y="9.25"
            width="5.25"
            height="4.25"
            rx="1.5"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "experience":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <line
            x1="4"
            y1="5"
            x2="4"
            y2="11"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeOpacity="0.55"
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="4"
            cy="3.75"
            r="1.75"
            fill="currentColor"
            fillOpacity={active ? 1 : 0}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="4"
            cy="12.25"
            r="1.75"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M8 3.75h6M8 6.25h4M8 12.25h5.5"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "activity":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          {/* 3x3 contribution heatmap cells */}
          <rect x="2" y="2" width="3.2" height="3.2" rx="0.8" fill="currentColor" fillOpacity={active ? 0.25 : 0.2} />
          <rect x="6.4" y="2" width="3.2" height="3.2" rx="0.8" fill="currentColor" fillOpacity={active ? 0.55 : 0.35} />
          <rect x="10.8" y="2" width="3.2" height="3.2" rx="0.8" fill={active ? "var(--gh-4)" : "currentColor"} fillOpacity={active ? 1 : 0.55} />
          <rect x="2" y="6.4" width="3.2" height="3.2" rx="0.8" fill="currentColor" fillOpacity={active ? 0.45 : 0.3} />
          <rect x="6.4" y="6.4" width="3.2" height="3.2" rx="0.8" fill={active ? "var(--gh-3)" : "currentColor"} fillOpacity={active ? 1 : 0.7} />
          <rect x="10.8" y="6.4" width="3.2" height="3.2" rx="0.8" fill="currentColor" fillOpacity={active ? 0.3 : 0.2} />
          <rect x="2" y="10.8" width="3.2" height="3.2" rx="0.8" fill="currentColor" fillOpacity={active ? 0.2 : 0.15} />
          <rect x="6.4" y="10.8" width="3.2" height="3.2" rx="0.8" fill="currentColor" fillOpacity={active ? 0.65 : 0.45} />
          <rect x="10.8" y="10.8" width="3.2" height="3.2" rx="0.8" fill={active ? "var(--gh-4)" : "currentColor"} fillOpacity={active ? 1 : 0.85} />
        </svg>
      );

    case "oss":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <circle
            cx="4.5"
            cy="3.75"
            r="1.75"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="4.5"
            cy="12.25"
            r="1.75"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="11.75"
            cy="10.5"
            r="1.75"
            fill="currentColor"
            fillOpacity={active ? 1 : 0}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M4.5 5.5v5M4.5 5.5c0 2.5 2 3.75 5.5 4.5"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "skills":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <path
            d="M8 2L14 5.25L8 8.5L2 5.25L8 2Z"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M2.5 8.5L8 11.5L13.5 8.5M2.5 11.5L8 14.25L13.5 11.5"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "blogs":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <rect
            x="2.5"
            y="2"
            width="11"
            height="12"
            rx="1.75"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M5.25 5.5h5.5M5.25 8.25h5.5M5.25 11h3.25"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "education":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <path
            d="M8 2.5L14.25 5.75L8 9L1.75 5.75L8 2.5Z"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M4.25 7.25v3.5c0 .9 1.7 1.75 3.75 1.75s3.75-.85 3.75-1.75v-3.5M14.25 6v4"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "achievements":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <circle
            cx="8"
            cy="6.25"
            r="3.75"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M5.75 9.5L4.75 14L8 12.25L11.25 14L10.25 9.5"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "hero":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <rect
            x="2"
            y="2"
            width="12"
            height="12"
            rx="2.5"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="8"
            cy="6.25"
            r="1.75"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M4.75 11.75c.6-1.5 1.85-2.25 3.25-2.25s2.65.75 3.25 2.25"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "about":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <path
            d="M2.5 4h11M2.5 7.25h11M2.5 10.5h7.5"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="12.5"
            cy="11.25"
            r="1.25"
            fill="currentColor"
            fillOpacity={active ? 1 : 0.45}
          />
        </svg>
      );

    case "contact":
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <rect
            x="2"
            y="3.25"
            width="12"
            height="9.5"
            rx="1.75"
            fill="currentColor"
            fillOpacity={fillOpacity}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M2.75 4.25L8 8.25l5.25-4"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );

    case "footer":
    case "navigation":
    default:
      return (
        <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className={className}>
          <rect
            x="2"
            y="2.5"
            width="12"
            height="11"
            rx="2"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeOpacity="0.45"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="2"
            y={type === "navigation" ? "2.5" : "9.75"}
            width="12"
            height="3.75"
            rx="1.5"
            fill="currentColor"
            fillOpacity={active ? 0.24 : 0.1}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      );
  }
}
