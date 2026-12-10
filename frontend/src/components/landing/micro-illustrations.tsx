import React from "react";

const GITHUB_HEATMAP_COLORS = [
  "var(--gh-0)",
  "var(--gh-1)",
  "var(--gh-2)",
  "var(--gh-3)",
  "var(--gh-4)",
] as const;

/** Deterministic organic GitHub contribution level (0–4) with realistic weekday streaks */
function getHeatmapLevel(col: number, row: number): number {
  const isWeekend = row === 0 || row === 6;
  const wave = Math.sin(col * 0.55 + row * 1.1) + Math.cos(col * 0.31 - row * 0.7);
  const hash = ((col * 17 + row * 31 + col * row * 7) % 13) / 13;
  const score = wave * 0.45 + hash * 0.9 - (isWeekend ? 0.45 : 0);
  if (score < 0.28) return 0;
  if (score < 0.52) return 1;
  if (score < 0.76) return 2;
  if (score < 0.98) return 3;
  return 4;
}

function renderGithubHeatmapCells({
  cols,
  rows,
  startX,
  startY,
  size,
  gap,
  radius = 0.75,
}: {
  cols: number;
  rows: number;
  startX: number;
  startY: number;
  size: number;
  gap: number;
  radius?: number;
}) {
  const cells: React.ReactNode[] = [];
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const level = getHeatmapLevel(c, r);
      cells.push(
        <rect
          key={`${c}-${r}`}
          x={Number((startX + c * (size + gap)).toFixed(2))}
          y={Number((startY + r * (size + gap)).toFixed(2))}
          width={size}
          height={size}
          rx={radius}
          fill={GITHUB_HEATMAP_COLORS[level]}
        />
      );
    }
  }
  return cells;
}

/**
 * Tally-style loose brush-ink floating head sketch:
 * Guy with sketchy square glasses + hand-drawn speech bubble + confetti dash
 */
function GuySquareGlassesFace({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 210 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Floating subtle diagonal dash (upper-left, matching Tally reference) */}
      <path
        d="M14 14L34 35"
        stroke="var(--illus-ink)"
        strokeOpacity="0.22"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Hand-drawn Speech Bubble (upper-right) with thickened lower ink edge */}
      <path
        d="M114 48C105 39 109 19 128 11C148 3 182 5 194 20C205 34 198 55 178 64C158 72 130 71 115 62C110 64 104 65 102 62C101 59 107 55 111 51"
        fill="var(--illus-card-bg)"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Signature heavier ink stroke along bottom curve of bubble */}
      <path
        d="M106 61C124 70 156 71 177 63"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      {/* 3 bold hand-drawn lines inside bubble + coral exclamation mark */}
      <path
        d="M123 28C136 25 148 23 160 22"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M124 39C140 36 158 34 174 33"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M126 50C141 48 156 46 171 45"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M185 26L182 39"
        stroke="var(--color-brand-accent)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="180.5" cy="47.5" r="2.4" fill="var(--color-brand-accent)" />

      {/* Loose, tilted open-contour floating head (Guy with Square Glasses) */}
      <g transform="translate(26 42) rotate(-14 36 38)">
        {/* Left & Right C-shaped sketch ears */}
        <path
          d="M12 40C4 39 2 49 9 53C12 54.5 14 54 15.5 53"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M65 36C72 34 75 42 69 47"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.4"
          strokeLinecap="round"
        />

        {/* Open-contour head jawline & crown (broken stroke feel like reference) */}
        <path
          d="M16 32C14 52 24 68 42 68C60 68 68 54 66 35C64 18 52 10 36 11C28 11.5 22 15 18 21"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.7"
          strokeLinecap="round"
        />

        {/* Loose sketchy hair curl on top */}
        <path
          d="M23 19C29 22 36 19 39 14C42 18 48 19 54 16"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Sketchy Square Glasses (slightly organic hand-drawn rectangles) */}
        <path
          d="M22 32C26 31 33 31 37 32C37.6 36 37.4 41 36.6 44C32 44.8 25.5 44.6 22 43.8C21.3 40 21.4 35.5 22 32Z"
          stroke="var(--illus-ink)"
          strokeOpacity="0.88"
          strokeWidth="3.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M44.5 31.5C49 30.8 55.5 30.8 59.5 31.8C60 35.5 59.8 40.5 59 43.5C55 44.4 48.5 44.2 44.5 43.4C43.8 39.5 43.9 35 44.5 31.5Z"
          stroke="var(--illus-ink)"
          strokeOpacity="0.88"
          strokeWidth="3.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Glasses bridge */}
        <path
          d="M37.5 36.5C39.5 35.5 42 35.5 44 36.5"
          stroke="var(--illus-ink)"
          strokeOpacity="0.88"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Simple expressive dot eyes inside frames */}
        <circle cx="29.5" cy="37.8" r="2.1" fill="var(--illus-ink)" fillOpacity="0.88" />
        <circle cx="51.8" cy="37.6" r="2.1" fill="var(--illus-ink)" fillOpacity="0.88" />

        {/* Expressive single-stroke nose & quirky smile */}
        <path
          d="M42.5 44C45.5 47.5 47.5 50 43 52"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M34.5 56.5C39 60.5 47 59.5 51 55.5"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Tally-style loose brush-ink floating head sketch:
 * Girl with sketchy high ponytail + hand-drawn speech bubble + confetti dash
 */
function GirlPonytailFace({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 210 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Floating subtle diagonal dash (upper-right) */}
      <path
        d="M194 16L176 34"
        stroke="var(--illus-ink)"
        strokeOpacity="0.22"
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Hand-drawn Speech Bubble (upper-left) pointing toward girl */}
      <path
        d="M96 48C104 39 100 19 82 11C62 3 28 5 16 20C6 34 12 55 32 64C52 72 80 71 95 62C100 64 106 65 108 62C109 59 103 55 99 51"
        fill="var(--illus-card-bg)"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M104 61C86 70 54 71 33 63"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      {/* 3 hand-drawn strokes + coral sparkle inside bubble */}
      <path
        d="M44 23C58 24 72 26 84 28"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M36 34C52 35 68 37 83 39"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M40 46C55 47 69 49 82 50"
        stroke="var(--illus-ink)"
        strokeOpacity="0.86"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M25 27L28 40"
        stroke="var(--color-brand-accent)"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="29.5" cy="48.5" r="2.4" fill="var(--color-brand-accent)" />

      {/* Loose, tilted open-contour floating head (Girl with High Ponytail) */}
      <g transform="translate(106 42) rotate(12 36 38)">
        {/* Loose sketchy high ponytail swooping out from upper-right of head */}
        <path
          d="M58 17C70 10 85 17 85 32C85 43 79 51 84 58"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.7"
          strokeLinecap="round"
        />
        <path
          d="M61 23C71 21 76 29 74 41C73 48 75 54 81 58"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        {/* Coral brush-stroke hair tie */}
        <path
          d="M57 14C60 18 61 23 59 27"
          stroke="var(--color-brand-accent)"
          strokeWidth="4.6"
          strokeLinecap="round"
        />

        {/* Loose C-ear on left */}
        <path
          d="M14 40C7 40 6 49 13 52"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.4"
          strokeLinecap="round"
        />

        {/* Open-contour head jawline & crown */}
        <path
          d="M59 29C63 48 55 66 37 67C20 68 12 54 14 35C16 18 28 11 43 12C49 12.5 54 15 57 19"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.7"
          strokeLinecap="round"
        />

        {/* Soft sketchy side-swept bangs */}
        <path
          d="M17 28C26 24 36 21 44 16C48 21 53 25 58 26"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Expressive brows + dot eyes */}
        <path
          d="M23 34C26 31.5 30 31.5 32 33M43 32.5C46 31 50 31.5 52 33.5"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="28" cy="40" r="2.2" fill="var(--illus-ink)" fillOpacity="0.88" />
        <circle cx="47" cy="39.5" r="2.2" fill="var(--illus-ink)" fillOpacity="0.88" />

        {/* Expressive single-stroke nose & warm open smile */}
        <path
          d="M36 42C33.5 46 32.5 48.5 36.5 50"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M29 55.5C33.5 60 41.5 59.5 45.5 55"
          stroke="var(--illus-ink)"
          strokeOpacity="0.86"
          strokeWidth="3.3"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

/**
 * Hero Left Margin — guy with square glasses + speech bubble spaced cleanly above the tilted laptop
 */
export function HeroLeftArtifact({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex w-[276px] flex-col items-start gap-7 select-none ${className}`}
    >
      <GuySquareGlassesFace className="ml-2 h-auto w-[176px] shrink-0" />

      <svg
        viewBox="0 0 300 202"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full -rotate-[6deg] drop-shadow-[0_10px_22px_rgba(0,0,0,0.12)]"
      >
        <defs>
          <clipPath id="bp-laptop-screen-clip">
            <rect x="30" y="16" width="240" height="150" rx="5" />
          </clipPath>
        </defs>

        {/* Subtle coral pen sparkles floating above top-left corner */}
        <path
          d="M16 14L17.8 19.2L23 21L17.8 22.8L16 28L14.2 22.8L9 21L14.2 19.2L16 14Z"
          stroke="var(--color-brand-accent)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="6" r="1.8" fill="var(--color-brand-accent)" />

        {/* Perfect Widescreen Laptop Outer Chassis / Lid */}
        <rect
          x="24"
          y="10"
          width="252"
          height="162"
          rx="10"
          fill="var(--illus-chassis)"
          stroke="var(--illus-chassis-stroke)"
          strokeWidth="1.75"
        />

        {/* Inner Crisp Screen Display */}
        <rect
          x="30"
          y="16"
          width="240"
          height="150"
          rx="5"
          fill="var(--illus-screen-bg)"
        />

        {/* Tiny centered webcam dot in top bezel */}
        <circle cx="150" cy="13" r="1.25" fill="#63636E" />

        {/* Centered PDF-proportioned hand-drawn portfolio inside the wide screen */}
        <g clipPath="url(#bp-laptop-screen-clip)">
          {/* Hand-drawn pen circle avatar */}
          <path
            d="M93.5 24.5C97.8 24.1 101.4 27.3 101.2 31.4C101 35.6 97.4 38.4 93.1 38.2C88.9 38 85.8 34.8 86.1 30.7C86.4 26.7 89.6 24.3 94.2 24.7"
            stroke="var(--illus-ink)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          {/* Hand-drawn pen scribble line 1 (name) */}
          <path
            d="M107 29.5C109 28 111 31 113.5 29.4C116 27.9 118 30.8 120.5 29.2C123 27.8 125.5 30.6 128 29.3C130.5 28 133 30.5 135.5 29.2C137.5 28.2 139.5 30.2 141.5 29.4"
            stroke="var(--illus-ink)"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          {/* Hand-drawn pen scribble line 2 (subtitle) */}
          <path
            d="M107.5 35.2C109.5 34 111.5 36.4 114 35C116.5 33.8 118.5 36.2 121 34.9C123.5 33.7 125.5 36 128 35"
            stroke="var(--illus-ink)"
            strokeOpacity="0.68"
            strokeWidth="1.05"
            strokeLinecap="round"
          />

          {/* Right side tiny hand-drawn X + square social icon */}
          <path
            d="M196 27.5L202 34.5M202 27.5L196 34.5M197.4 27.5L203.2 34.5"
            stroke="var(--illus-ink)"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M206.5 27.8C209.5 27.4 212 27.6 213.8 28.1C214.1 30.2 214 32.5 213.6 34.4C211 34.7 208.5 34.6 206.4 34.2C206.1 32 206.2 29.6 206.5 27.8Z"
            stroke="var(--illus-ink)"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="210.1" cy="31.1" r="1.1" fill="var(--illus-ink)" />

          {/* Clean bio line */}
          <text
            x="86"
            y="51"
            fill="var(--illus-ink)"
            fontSize="7.4"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
            letterSpacing="-0.015em"
          >
            hello my name is jimmy and i am a design
          </text>
          <text
            x="86"
            y="60"
            fill="var(--illus-ink)"
            fontSize="7.4"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
            letterSpacing="-0.015em"
          >
            engineer
          </text>

          {/* WORK section */}
          <text
            x="86"
            y="73.5"
            fill="var(--illus-ink)"
            fontSize="6.6"
            fontWeight="600"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
            letterSpacing="0.06em"
          >
            WORK
          </text>
          <path
            d="M86 75.5C93 74.7 101 75.6 107.5 75.1"
            stroke="var(--illus-ink)"
            strokeOpacity="0.35"
            strokeWidth="0.9"
            strokeLinecap="round"
          />

          {/* Work Row 1: AI + hand-drawn pen scribble + 2026 */}
          <path
            d="M87.5 87L90 80.5L92.5 87M88.5 85H91.5M95 80.8V87"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M101 84.4C103.2 82.9 105.5 85.8 108 84.2C110.5 82.8 112.8 85.6 115.2 84.1C117.8 82.7 120.2 85.5 122.8 84.1C125.2 82.9 127.6 85.4 130.2 84.2C132.4 83.2 134.5 85.1 136.5 84.3"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <text
            x="213"
            y="86.5"
            textAnchor="end"
            fill="var(--illus-ink)"
            fontSize="6.8"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            2026
          </text>

          {/* Work Row 2: Hand-drawn little apple/company glyph + pen scribble + 2024 */}
          <path
            d="M91.2 92.6C91.6 91.5 92.6 91.1 93.2 91.1M88.6 94.5C87.6 95.8 88.1 98.8 89.6 99.4C90.4 99.7 91 99.2 91.6 99.2C92.2 99.2 92.9 99.7 93.7 99.4C95.1 98.8 95.6 95.9 94.6 94.5C93.8 93.5 92.4 93.8 91.6 94.1C90.8 93.8 89.4 93.5 88.6 94.5Z"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M101 96.8C103.5 95.3 105.8 98.1 108.4 96.6C111 95.2 113.4 98 116 96.5C118.5 95.1 121 97.9 123.6 96.5C126 95.3 128.4 97.7 131 96.6C133 95.8 134.8 97.4 136.5 96.7"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <text
            x="213"
            y="99"
            textAnchor="end"
            fill="var(--illus-ink)"
            fontSize="6.8"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            2024
          </text>

          {/* Projects section */}
          <text
            x="86"
            y="115.5"
            fill="var(--illus-ink)"
            fontSize="7.4"
            fontWeight="600"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            Projects
          </text>
          <path
            d="M86.5 121.5C89 120 91.5 122.9 94 121.4C96.5 120 99 122.8 101.5 121.3C104 119.9 106.5 122.7 109 121.3C111.5 120.1 114 122.5 116.5 121.4C119 120.3 121.2 122.3 123.5 121.5"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M86.5 128C89 126.6 91.5 129.3 94.2 127.8C96.8 126.4 99.2 129.2 101.8 127.8C104.4 126.5 107 129.1 109.5 127.8C112 126.7 114.5 129 117.2 127.9C119.5 127 121.5 128.6 123 128"
            stroke="var(--illus-ink)"
            strokeOpacity="0.72"
            strokeWidth="1.05"
            strokeLinecap="round"
          />

          {/* Bottom hand-drawn card with UI-accurate 7-row GitHub contribution heatmap */}
          <path
            d="M86 168C85.5 153 85.4 140 86.2 135.5C86.7 132.8 89.2 131.8 94 131.5C118 130.5 178 130.3 203.5 131.4C208.5 131.7 211.2 133 211.8 135.8C212.6 140.2 212.5 153 212 168"
            fill="var(--illus-card-bg)"
            stroke="var(--illus-ink)"
            strokeOpacity="0.75"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <g
            fill="var(--illus-ink-muted)"
            fontSize="4.4"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            <text x="94" y="138">Jan</text>
            <text x="112" y="138">Feb</text>
            <text x="130" y="138">Mar</text>
            <text x="148" y="138">Apr</text>
            <text x="166" y="138">May</text>
            <text x="184" y="138">Jun</text>
          </g>
          {renderGithubHeatmapCells({
            cols: 29,
            rows: 7,
            startX: 94,
            startY: 140.5,
            size: 2.65,
            gap: 1.15,
            radius: 0.65,
          })}
        </g>

        {/* Sleek Laptop Base / Keyboard Deck */}
        <path
          d="M10 172H290C292.2 172 294 173.8 294 176V178C294 182.4 290.4 186 286 186H14C9.6 186 6 182.4 6 178V176C6 173.8 7.8 172 10 172Z"
          fill="var(--illus-base)"
          stroke="var(--illus-chassis-stroke)"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M128 172H172V175.5C172 177.2 170.6 178.5 169 178.5H131C129.4 178.5 128 177.2 128 175.5V172Z"
          fill="var(--illus-base-notch)"
          stroke="var(--illus-chassis-stroke)"
          strokeWidth="1.25"
        />
        <rect x="26" y="186" width="18" height="2.5" rx="1.25" fill="var(--illus-chassis)" />
        <rect x="256" y="186" width="18" height="2.5" rx="1.25" fill="var(--illus-chassis)" />
      </svg>
    </div>
  );
}

/**
 * Hero Right Margin — tilted smartphone spaced cleanly above the girl with ponytail + speech bubble
 */
export function HeroRightArtifact({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex w-[236px] flex-col items-center gap-7 select-none ${className}`}
    >
      <svg
        viewBox="0 0 180 272"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-[150px] shrink-0 rotate-[6deg] drop-shadow-[0_10px_22px_rgba(0,0,0,0.12)]"
      >
        <defs>
          <clipPath id="bp-phone-screen-clip">
            <rect x="26" y="18" width="128" height="236" rx="16" />
          </clipPath>
        </defs>

        {/* Subtle coral pen sparkles floating near top-right */}
        <path
          d="M164 16L165.8 21.2L171 23L165.8 24.8L164 30L162.2 24.8L157 23L162.2 21.2L164 16Z"
          stroke="var(--color-brand-accent)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="152" cy="8" r="1.8" fill="var(--color-brand-accent)" />

        {/* Side Hardware Buttons */}
        <rect x="17.5" y="54" width="2.5" height="16" rx="1.25" fill="var(--illus-chassis-stroke)" />
        <rect x="17.5" y="76" width="2.5" height="24" rx="1.25" fill="var(--illus-chassis-stroke)" />
        <rect x="160" y="68" width="2.5" height="30" rx="1.25" fill="var(--illus-chassis-stroke)" />

        {/* Sleek Smartphone Outer Chassis */}
        <rect
          x="20"
          y="12"
          width="140"
          height="248"
          rx="22"
          fill="var(--illus-chassis)"
          stroke="var(--illus-chassis-stroke)"
          strokeWidth="1.75"
        />

        {/* Crisp Mobile Screen */}
        <rect
          x="26"
          y="18"
          width="128"
          height="236"
          rx="16"
          fill="var(--illus-screen-bg)"
        />

        {/* Minimalist Dynamic Island / Speaker Pill */}
        <rect x="72" y="24" width="36" height="7" rx="3.5" fill="var(--illus-chassis)" />

        {/* Hand-drawn pen-scribble mobile portfolio inside screen */}
        <g clipPath="url(#bp-phone-screen-clip)">
          <path
            d="M44.5 44.5C48.8 44.1 52.3 47.2 52.1 51.3C51.9 55.5 48.3 58.3 44.1 58.1C39.9 57.9 36.9 54.7 37.2 50.7C37.5 46.8 40.6 44.4 45.1 44.7"
            stroke="var(--illus-ink)"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M57 49.4C59 48 61 50.8 63.4 49.3C65.8 47.9 67.8 50.6 70.2 49.2C72.6 47.8 74.8 50.4 77.2 49.2C79.2 48.2 81 50 82.8 49.3"
            stroke="var(--illus-ink)"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M57.4 55C59.4 53.8 61.4 56.1 63.8 54.8C66.2 53.6 68.2 55.9 70.6 54.7C72.8 53.6 74.6 55.6 76.8 54.8"
            stroke="var(--illus-ink)"
            strokeOpacity="0.68"
            strokeWidth="1.05"
            strokeLinecap="round"
          />

          <path
            d="M124 47.5L129.8 54.2M129.8 47.5L124 54.2M125.3 47.5L131 54.2"
            stroke="var(--illus-ink)"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M134.5 47.8C137.4 47.4 139.8 47.6 141.6 48.1C141.9 50.2 141.8 52.4 141.4 54.2C138.9 54.5 136.5 54.4 134.4 54C134.1 51.9 134.2 49.6 134.5 47.8Z"
            stroke="var(--illus-ink)"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="138" cy="51" r="1.1" fill="var(--illus-ink)" />

          <text
            x="37"
            y="72"
            fill="var(--illus-ink)"
            fontSize="7.8"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
            letterSpacing="-0.015em"
          >
            hello my name is jimmy
          </text>
          <text
            x="37"
            y="82"
            fill="var(--illus-ink)"
            fontSize="7.8"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
            letterSpacing="-0.015em"
          >
            and i am a design engineer
          </text>

          <text
            x="37"
            y="100"
            fill="var(--illus-ink)"
            fontSize="6.8"
            fontWeight="600"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
            letterSpacing="0.06em"
          >
            WORK
          </text>
          <path
            d="M37 102.2C44 101.4 52 102.3 59 101.8"
            stroke="var(--illus-ink)"
            strokeOpacity="0.35"
            strokeWidth="0.9"
            strokeLinecap="round"
          />

          <path
            d="M38.5 115L41 108.5L43.5 115M39.5 113H42.5M46 108.8V115"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M52 112.4C54.2 110.9 56.5 113.8 59 112.2C61.5 110.8 63.8 113.6 66.2 112.1C68.8 110.7 71.2 113.5 73.8 112.1C76.2 110.9 78.6 113.4 81.2 112.2C83.4 111.2 85.5 113.1 87.5 112.3"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <text
            x="141"
            y="114.5"
            textAnchor="end"
            fill="var(--illus-ink)"
            fontSize="7"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            2026
          </text>

          <path
            d="M42.2 123.6C42.6 122.5 43.6 122.1 44.2 122.1M39.6 125.5C38.6 126.8 39.1 129.8 40.6 130.4C41.4 130.7 42 130.2 42.6 130.2C43.2 130.2 43.9 130.7 44.7 130.4C46.1 129.8 46.6 126.9 45.6 125.5C44.8 124.5 43.4 124.8 42.6 125.1C41.8 124.8 40.4 124.5 39.6 125.5Z"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M52 127.8C54.5 126.3 56.8 129.1 59.4 127.6C62 126.2 64.4 129 67 127.5C69.5 126.1 72 128.9 74.6 127.5C77 126.3 79.4 128.7 82 127.6C84 126.8 85.8 128.4 87.5 127.7"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <text
            x="141"
            y="130"
            textAnchor="end"
            fill="var(--illus-ink)"
            fontSize="7"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            2024
          </text>

          <text
            x="37"
            y="150"
            fill="var(--illus-ink)"
            fontSize="7.8"
            fontWeight="600"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            Projects
          </text>
          <path
            d="M37.5 157C40 155.5 42.5 158.4 45 156.9C47.5 155.5 50 158.3 52.5 156.8C55 155.4 57.5 158.2 60 156.8C62.5 155.6 65 158 67.5 156.9C70 155.8 72.4 157.8 75 157"
            stroke="var(--illus-ink)"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M37.5 164.5C40 163.1 42.5 165.8 45.2 164.3C47.8 162.9 50.2 165.7 52.8 164.3C55.4 163 58 165.6 60.5 164.3C63 163.2 65.5 165.5 68.2 164.4C70.5 163.5 72.5 165.1 74 164.5"
            stroke="var(--illus-ink)"
            strokeOpacity="0.72"
            strokeWidth="1.05"
            strokeLinecap="round"
          />

          {/* Bottom hand-drawn card with UI-accurate 7-row GitHub contribution heatmap */}
          <path
            d="M38 234C37.5 212 37.4 190 38.2 182.5C38.7 178.8 41.4 177.4 46.5 177.1C69 175.8 110 175.5 133.5 176.9C138.2 177.2 140.8 178.8 141.4 182.5C142.1 190 142 212 141.5 234C130 235.2 50 235.2 38 234Z"
            fill="var(--illus-card-bg)"
            stroke="var(--illus-ink)"
            strokeOpacity="0.75"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text
            x="44"
            y="185"
            fill="var(--illus-ink)"
            fontSize="4.8"
            fontWeight="600"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            1,248 contributions
          </text>
          <text
            x="135"
            y="185"
            textAnchor="end"
            fill="var(--illus-ink-muted)"
            fontSize="4.5"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            2026
          </text>
          <g
            fill="var(--illus-ink-muted)"
            fontSize="4.3"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            <text x="44" y="192">Mar</text>
            <text x="64" y="192">Apr</text>
            <text x="84" y="192">May</text>
            <text x="104" y="192">Jun</text>
            <text x="124" y="192">Jul</text>
          </g>
          {renderGithubHeatmapCells({
            cols: 21,
            rows: 7,
            startX: 44,
            startY: 194.5,
            size: 3.15,
            gap: 1.2,
            radius: 0.75,
          })}
          <text
            x="97"
            y="230.2"
            textAnchor="end"
            fill="var(--illus-ink-muted)"
            fontSize="4.1"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            Less
          </text>
          {GITHUB_HEATMAP_COLORS.map((color, idx) => (
            <rect
              key={color}
              x={99.5 + idx * 4.1}
              y="227.3"
              width="2.9"
              height="2.9"
              rx="0.65"
              fill={color}
            />
          ))}
          <text
            x="122"
            y="230.2"
            fill="var(--illus-ink-muted)"
            fontSize="4.1"
            fontWeight="500"
            fontFamily="var(--font-inter), ui-sans-serif, system-ui, sans-serif"
          >
            More
          </text>
        </g>

        {/* Subtle Home Indicator Bar */}
        <rect x="70" y="245" width="40" height="3" rx="1.5" fill="var(--illus-ink)" fillOpacity="0.22" />
      </svg>

      {/* Hand-inked Girl with Ponytail + speech bubble cleanly separated below smartphone */}
      <GirlPonytailFace className="h-auto w-[176px] shrink-0" />
    </div>
  );
}

/**
 * Section 1 Featured Card Visual — Figma-like portfolio canvas with snap handles & variant blocks
 */
export function FeaturedBuilderGraphic() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-full max-w-[390px] select-none py-2"
    >
      <div
        className="rounded-xl border border-[var(--color-border-subtle)] bg-[var(--illus-surface)] p-4"
        style={{
          backgroundImage:
            "radial-gradient(var(--illus-dot-grid) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      >
        {/* Top floating canvas toolbar */}
        <div className="mb-3 flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border-subtle)] bg-[var(--illus-card-bg)] px-2 py-1 text-[11px] font-semibold text-[var(--color-text-heading)] shadow-2xs">
            <span className="h-2 w-2 rounded-full bg-[var(--color-brand-accent)]" />
            <span>Template · Developer</span>
          </div>
          <div className="inline-flex items-center gap-1 rounded-md bg-[var(--color-cta-solid)] px-2 py-1 text-[10.5px] font-semibold text-white">
            <span>+ Add section</span>
          </div>
        </div>

        <div className="space-y-2.5">
          {/* Block 1: Hero */}
          <div className="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--illus-card-bg)] p-2.5 shadow-2xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-5 w-5 rounded-full bg-[var(--color-bg-pill)]" />
                <div className="space-y-1">
                  <div className="h-2 w-20 rounded-full bg-[var(--illus-ink)] opacity-80" />
                  <div className="h-1.5 w-14 rounded-full bg-[var(--illus-ink)] opacity-25" />
                </div>
              </div>
              <span className="rounded bg-[var(--color-bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--color-text-muted)]">
                Hero
              </span>
            </div>
          </div>

          {/* Block 2: Active Selected Projects Block with Coral Figma Frame */}
          <div className="relative rounded-lg border-2 border-[var(--color-brand-accent)] bg-[var(--illus-card-bg)] p-3 shadow-[0_6px_18px_rgba(255,77,26,0.14)]">
            <span className="absolute -top-2.5 left-2.5 rounded bg-[var(--color-brand-accent)] px-1.5 py-0.5 text-[9.5px] font-bold tracking-[0.02em] text-white">
              Projects · Cards Grid
            </span>
            <span className="absolute -top-1 -left-1 h-2 w-2 rounded-[2px] border border-[var(--color-brand-accent)] bg-[var(--illus-card-bg)]" />
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-[2px] border border-[var(--color-brand-accent)] bg-[var(--illus-card-bg)]" />
            <span className="absolute -bottom-1 -left-1 h-2 w-2 rounded-[2px] border border-[var(--color-brand-accent)] bg-[var(--illus-card-bg)]" />
            <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-[2px] border border-[var(--color-brand-accent)] bg-[var(--illus-card-bg)]" />

            <div className="mt-1 grid grid-cols-2 gap-2">
              <div className="rounded-md border border-[var(--color-border-hairline)] bg-[var(--illus-surface)] p-2">
                <div className="h-1.5 w-12 rounded-full bg-[var(--illus-ink)] opacity-75" />
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--illus-ink)] opacity-20" />
                <div className="mt-1 h-1.5 w-3/4 rounded-full bg-[var(--illus-ink)] opacity-15" />
              </div>
              <div className="rounded-md border border-[var(--color-border-hairline)] bg-[var(--illus-surface)] p-2">
                <div className="h-1.5 w-14 rounded-full bg-[var(--illus-ink)] opacity-75" />
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--illus-ink)] opacity-20" />
                <div className="mt-1 h-1.5 w-2/3 rounded-full bg-[var(--illus-ink)] opacity-15" />
              </div>
            </div>
          </div>

          {/* Block 3: Drop-zone skeleton */}
          <div className="flex items-center justify-between rounded-lg border border-dashed border-[var(--color-border-subtle)] bg-[var(--illus-card-bg)]/70 px-3 py-2">
            <span className="text-[11px] font-medium text-[var(--color-text-muted)]">
              Drop Experience or Contact block here…
            </span>
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--color-brand-tint)] text-[11px] font-bold text-[var(--color-brand-accent-text)]">
              +
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Section 1 Right Card Visual — Auto-collapsing empty sections diagram
 */
export function AutoCollapseGraphic() {
  return (
    <div
      aria-hidden="true"
      className="mt-6 space-y-2 rounded-lg border border-[var(--color-border-hairline)] bg-[var(--illus-surface)] p-3.5 select-none"
    >
      <div className="flex items-center justify-between rounded-md border border-[var(--color-border-hairline)] bg-[var(--illus-card-bg)] px-2.5 py-1.5">
        <span className="text-[12px] font-semibold text-[var(--color-text-heading)]">
          About &amp; Bio
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-success-text)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Visible
        </span>
      </div>

      <div className="flex items-center justify-between rounded-md border border-[var(--color-border-hairline)] bg-[var(--illus-card-bg)] px-2.5 py-1.5">
        <span className="text-[12px] font-semibold text-[var(--color-text-heading)]">
          Projects (3)
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-success-text)]">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Visible
        </span>
      </div>

      <div className="flex items-center justify-between rounded-md border border-dashed border-[var(--color-border-subtle)] bg-[var(--illus-card-bg)]/50 px-2.5 py-1.5 opacity-80">
        <span className="text-[12px] font-medium text-[var(--color-text-muted)] line-through">
          Awards (empty)
        </span>
        <span className="rounded bg-[var(--color-brand-tint)] px-1.5 py-0.5 text-[10.5px] font-semibold text-[var(--color-brand-accent-text)]">
          Auto-hidden
        </span>
      </div>
    </div>
  );
}

/**
 * Section 2 Perched Micro-Illustration — snapping block + coral "+" trigger + crisp cursor
 */
export function SnapBlocksSpot({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 180 104"
      fill="none"
      className={className}
    >
      <rect
        x="86"
        y="14"
        width="74"
        height="46"
        rx="8"
        stroke="var(--illus-ink)"
        strokeOpacity="0.3"
        strokeWidth="1.8"
        strokeDasharray="5 4"
      />
      <rect
        x="16"
        y="36"
        width="74"
        height="48"
        rx="8"
        fill="var(--illus-card-bg)"
        stroke="var(--illus-ink)"
        strokeWidth="2"
      />
      <path
        d="M28 52H60M28 62H74M28 70H50"
        stroke="var(--illus-ink)"
        strokeOpacity="0.35"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <g transform="rotate(-5 98 44)">
        <rect
          x="62"
          y="22"
          width="74"
          height="46"
          rx="8"
          fill="var(--illus-card-bg)"
          stroke="var(--color-brand-accent)"
          strokeWidth="2.2"
        />
        <rect
          x="72"
          y="33"
          width="18"
          height="14"
          rx="3"
          fill="var(--color-brand-tint)"
          stroke="var(--color-brand-accent)"
          strokeWidth="1.4"
        />
        <path
          d="M97 37H124M97 44H116M72 56H122"
          stroke="var(--illus-ink)"
          strokeOpacity="0.65"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <circle cx="146" cy="72" r="14" fill="var(--color-brand-accent)" />
      <path
        d="M146 66V78M140 72H152"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M164 60L170 55M166 74H173M132 54L128 48"
        stroke="var(--color-brand-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M116 68L130 76L123 79L120 86L116 68Z"
        fill="var(--illus-ink)"
        stroke="var(--illus-card-bg)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Section 3 Perched Micro-Illustration — paper plane launching a miniature portfolio card
 */
export function SharePlaneSpot({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 184 98"
      fill="none"
      className={className}
    >
      <path
        d="M14 78C34 78 46 68 50 56C54 44 42 38 38 48C34 58 54 68 82 52"
        stroke="var(--color-brand-accent)"
        strokeWidth="2.2"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />
      <path
        d="M84 44L168 16L134 74L114 54L84 44Z"
        fill="var(--illus-card-bg)"
        stroke="var(--illus-ink)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M168 16L114 54L112 72L126 62"
        stroke="var(--illus-ink)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M118 40L148 28"
        stroke="var(--color-brand-accent)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M88 18L90 24L96 26L90 28L88 34L86 28L80 26L86 24L88 18Z"
        fill="var(--color-brand-accent)"
      />
      <circle cx="164" cy="52" r="3" fill="var(--color-brand-accent)" />
      <circle cx="64" cy="24" r="2.2" fill="var(--illus-ink)" fillOpacity="0.35" />
    </svg>
  );
}

/**
 * Section 4 Templates — 4 miniature live-coded wireframe thumbnails (Light + Dark mode reactive)
 */
export function MiniTemplateThumb({
  variant,
}: {
  variant: "developer" | "designer" | "student" | "professional";
}) {
  if (variant === "developer") {
    return (
      <div
        aria-hidden="true"
        className="mb-4 overflow-hidden rounded-lg border border-[var(--color-border-subtle)] bg-[#141418] p-3 select-none"
      >
        <div className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/25" />
          <span className="ml-auto rounded bg-[#4338CA]/40 px-1.5 py-0.5 text-[8px] font-semibold text-indigo-200">
            &lt;/&gt; dev
          </span>
        </div>
        <div className="mt-2.5 h-2 w-20 rounded-full bg-white/85" />
        <div className="mt-1 h-1.5 w-28 rounded-full bg-white/30" />
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          <div className="h-7 rounded border border-white/10 bg-white/[0.05] p-1.5">
            <div className="h-1 w-8 rounded-full bg-[var(--color-brand-accent)]" />
            <div className="mt-1 h-1 w-12 rounded-full bg-white/30" />
          </div>
          <div className="h-7 rounded border border-white/10 bg-white/[0.05] p-1.5">
            <div className="h-1 w-10 rounded-full bg-indigo-400" />
            <div className="mt-1 h-1 w-11 rounded-full bg-white/30" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === "designer") {
    return (
      <div
        aria-hidden="true"
        className="mb-4 overflow-hidden rounded-lg border border-[var(--color-border-subtle)] bg-[var(--illus-surface)] p-3 select-none"
      >
        <div className="grid grid-cols-[1.2fr_1fr] gap-2">
          <div>
            <div className="h-2.5 w-16 rounded-full bg-[var(--illus-ink)] opacity-85" />
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--illus-ink)] opacity-25" />
            <div className="mt-1 h-1.5 w-3/4 rounded-full bg-[var(--illus-ink)] opacity-15" />
            <span className="mt-2 inline-block h-3 w-10 rounded-full bg-[var(--color-brand-accent)]" />
          </div>
          <div className="grid grid-rows-2 gap-1.5">
            <div className="rounded bg-[var(--color-brand-tint)]" />
            <div className="rounded bg-[var(--color-cta-tint)]" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === "student") {
    return (
      <div
        aria-hidden="true"
        className="mb-4 overflow-hidden rounded-lg border border-[var(--color-border-subtle)] bg-[var(--illus-card-bg)] p-3 select-none"
      >
        <div className="flex items-center justify-between">
          <div className="h-2 w-18 rounded-full bg-[var(--illus-ink)] opacity-85" />
          <span className="rounded-full bg-[var(--color-success-tint)] px-1.5 py-0.5 text-[8px] font-semibold text-[var(--color-success-text)]">
            Internships
          </span>
        </div>
        <div className="mt-2.5 space-y-1.5 border-l-2 border-[var(--color-brand-accent)]/50 pl-2">
          <div className="h-1.5 w-24 rounded-full bg-[var(--illus-ink)] opacity-60" />
          <div className="h-1.5 w-20 rounded-full bg-[var(--illus-ink)] opacity-25" />
          <div className="h-1.5 w-16 rounded-full bg-[var(--illus-ink)] opacity-15" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="mb-4 overflow-hidden rounded-lg border border-[var(--color-border-subtle)] bg-[var(--illus-card-bg)] p-3 select-none"
    >
      <div className="flex items-center gap-2 border-b border-[var(--color-border-hairline)] pb-2">
        <span className="h-5 w-5 rounded-full bg-[var(--color-cta-tint)] ring-1 ring-[var(--color-cta-solid)]/30" />
        <div className="space-y-1">
          <div className="h-1.5 w-16 rounded-full bg-[var(--illus-ink)] opacity-80" />
          <div className="h-1 w-22 rounded-full bg-[var(--illus-ink)] opacity-25" />
        </div>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        <div className="h-5 rounded bg-[var(--color-bg-subtle)]" />
        <div className="h-5 rounded bg-[var(--color-bg-subtle)]" />
        <div className="h-5 rounded bg-[var(--color-bg-subtle)]" />
      </div>
    </div>
  );
}

/**
 * Final CTA Spotlight — compact pure-SVG browser crest with bursting layout cards
 */
export function CtaLaunchCrest() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto mb-6 flex h-[112px] w-[220px] items-end justify-center select-none"
    >
      <svg
        viewBox="0 0 220 112"
        fill="none"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d="M52 30L42 20M168 30L178 20M110 12V4M36 56L24 54M184 56L196 54"
          stroke="var(--color-brand-accent)"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M150 16L152.5 23.5L160 26L152.5 28.5L150 36L147.5 28.5L140 26L147.5 23.5L150 16Z"
          fill="var(--color-brand-accent)"
        />
        <g transform="rotate(-10 62 42)">
          <rect
            x="44"
            y="26"
            width="38"
            height="28"
            rx="5"
            fill="var(--illus-card-bg)"
            stroke="var(--illus-ink)"
            strokeWidth="2"
          />
          <path
            d="M52 36H74M52 43H66"
            stroke="var(--illus-ink)"
            strokeOpacity="0.45"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
        <g transform="rotate(9 158 50)">
          <rect
            x="138"
            y="38"
            width="40"
            height="28"
            rx="5"
            fill="var(--illus-card-bg)"
            stroke="var(--illus-ink)"
            strokeWidth="2"
          />
          <rect
            x="145"
            y="45"
            width="12"
            height="8"
            rx="2"
            fill="var(--color-brand-accent)"
          />
          <path
            d="M161 48H172M145 58H170"
            stroke="var(--illus-ink)"
            strokeOpacity="0.45"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </g>
        <rect
          x="74"
          y="42"
          width="72"
          height="50"
          rx="7"
          fill="var(--illus-screen-bg)"
          stroke="var(--illus-ink)"
          strokeWidth="2.2"
        />
        <path d="M74 53H146" stroke="var(--illus-ink)" strokeOpacity="0.18" strokeWidth="1.5" />
        <circle cx="82" cy="47.5" r="1.8" fill="var(--color-chrome-dot)" />
        <circle cx="88" cy="47.5" r="1.8" fill="var(--color-chrome-dot)" />
        <circle cx="94" cy="47.5" r="1.8" fill="var(--color-chrome-dot)" />
        <rect
          x="84"
          y="60"
          width="28"
          height="5"
          rx="2.5"
          fill="var(--illus-ink)"
        />
        <rect
          x="84"
          y="69"
          width="48"
          height="3.5"
          rx="1.75"
          fill="var(--illus-ink)"
          fillOpacity="0.28"
        />
        <rect
          x="84"
          y="77"
          width="20"
          height="7"
          rx="3.5"
          fill="var(--color-cta-solid)"
        />
        <path
          d="M58 94H162"
          stroke="var(--illus-ink)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
