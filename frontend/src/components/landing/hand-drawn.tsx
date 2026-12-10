import React from "react";

export function SquiggleUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 18"
      fill="none"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        d="M3 12.5C22 4.5 39 14.5 58 9.5C77 4.5 96 14 115 9C134 4 153 14 172 9C190 4.5 204 12.5 217 8.5"
        stroke="var(--color-brand-accent)"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LoopUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 20"
      fill="none"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        d="M4 13C42 7 115 5 156 10.5M26 17C64 12.5 112 12 142 15"
        stroke="var(--color-brand-accent)"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SweepUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 140 14"
      fill="none"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        d="M3 10.5C38 4.2 98 3.5 137 8.5"
        stroke="var(--color-brand-accent)"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function HandOval({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 156 64"
      fill="none"
      preserveAspectRatio="none"
      className={className}
    >
      <path
        d="M18 17C46 5 118 4 141 19C156 29 149 48 122 55C88 63 31 60 12 45C-1 35 6 19 36 11"
        stroke="var(--color-brand-accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CurvedArrow({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 56"
      fill="none"
      className={className}
    >
      <path
        d="M12 6C8 24 22 40 50 44M41 34L54 44.5L40 51"
        stroke="var(--color-brand-accent)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ConfettiDashes({
  side,
  className = "",
}: {
  side: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 220"
      fill="none"
      className={className}
    >
      {side === "left" ? (
        <>
          <path
            d="M28 32L42 24M68 62L79 52M18 112L34 118M74 148L86 138M34 184L48 178"
            stroke="var(--color-brand-accent)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M84 22L92 34M42 84L52 94M88 106L98 112M20 154L30 144M78 196L90 202"
            stroke="var(--illus-ink)"
            strokeOpacity="0.28"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="56" cy="46" r="3" fill="var(--color-brand-accent)" />
          <circle cx="48" cy="134" r="2.5" fill="var(--illus-ink)" fillOpacity="0.28" />
        </>
      ) : (
        <>
          <path
            d="M92 32L78 24M52 62L41 52M102 112L86 118M46 148L34 138M86 184L72 178"
            stroke="var(--color-brand-accent)"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M36 22L28 34M78 84L68 94M32 106L22 112M100 154L90 144M42 196L30 202"
            stroke="var(--illus-ink)"
            strokeOpacity="0.28"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="64" cy="46" r="3" fill="var(--color-brand-accent)" />
          <circle cx="72" cy="134" r="2.5" fill="var(--illus-ink)" fillOpacity="0.28" />
        </>
      )}
    </svg>
  );
}

export function PaperPlaneDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 110 72"
      fill="none"
      className={className}
    >
      <path
        d="M6 58C24 54 34 42 46 34"
        stroke="var(--color-brand-accent)"
        strokeWidth="2.4"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />
      <path
        d="M52 30L102 12L82 54L68 38L52 30Z"
        stroke="#000000"
        strokeWidth="2.2"
        strokeLinejoin="round"
        fill="#FFFFFF"
      />
      <path
        d="M102 12L68 38L66 52L76 44"
        stroke="#000000"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="96" cy="54" r="3" fill="var(--color-brand-accent)" />
    </svg>
  );
}

export function BlocksDoodle({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 116 76"
      fill="none"
      className={className}
    >
      <rect
        x="14"
        y="28"
        width="44"
        height="34"
        rx="6"
        stroke="#000000"
        strokeWidth="2.2"
        fill="#FFFFFF"
      />
      <rect
        x="48"
        y="12"
        width="46"
        height="32"
        rx="6"
        stroke="#000000"
        strokeWidth="2.2"
        fill="#FFFFFF"
      />
      <circle cx="96" cy="48" r="11" fill="var(--color-brand-accent)" />
      <path
        d="M96 43V53M91 48H101"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M24 41H44M24 49H38M58 24H82M58 32H74"
        stroke="#37352F"
        strokeOpacity="0.45"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
