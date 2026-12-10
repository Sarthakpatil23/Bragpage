"use client";

import React, { useState } from "react";
import { ArrowRight, Check, CheckCircle2, Globe, XCircle } from "lucide-react";
import { RESERVED_SLUGS, isValidUsername } from "@/lib/reserved-slugs";
import { CurvedArrow } from "./hand-drawn";

export function UsernameChecker() {
  const [rawHandle, setRawHandle] = useState("sarthak");
  const [claimedHandle, setClaimedHandle] = useState<string | null>(null);

  const normalized = rawHandle.trim().toLowerCase().replace(/\s+/g, "-");
  const isEmpty = normalized.length === 0;
  const isReserved = RESERVED_SLUGS.has(normalized);
  const isValid = !isEmpty && isValidUsername(normalized);
  const isCurrentClaimed = claimedHandle !== null && claimedHandle === normalized;

  const handleClaim = () => {
    if (!isValid) return;
    setClaimedHandle(normalized);
  };

  return (
    <div className="bp-card flex flex-col justify-between p-8">
      <div>
        <Globe
          className="h-5 w-5 text-[var(--color-brand-accent)]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h3 className="mt-3 text-[18px] font-extrabold leading-[1.15] text-[var(--color-text-heading)]">
          Claim your Bragpage link
        </h3>
        <p className="mt-2 text-[16px] leading-[1.5] text-[var(--color-text-primary)] text-pretty">
          Publish straight to a clean, memorable URL you can drop on your resume, GitHub profile, and LinkedIn bio. Try typing your name below.
        </p>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center gap-2 pl-2">
          <CurvedArrow className="h-10 w-10 shrink-0" />
          <span className="text-[13px] font-medium text-[var(--color-text-muted)]">
            Live handle check (reserved routes like{" "}
            <code className="rounded bg-[var(--color-bg-subtle)] px-1 py-0.5 text-[12px] text-[var(--color-text-primary)]">
              admin
            </code>{" "}
            are automatically protected)
          </span>
        </div>

        {/* Interactive Claim Widget */}
        <div className="bp-browser p-5">
          <label
            htmlFor="bragpage-handle-input"
            className="block text-[12px] font-semibold uppercase tracking-[0.05em] text-[var(--color-text-muted)]"
          >
            Your portfolio URL
          </label>

          <div className="mt-2 flex items-center rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-chrome-bg)] px-3 py-2 focus-within:border-[var(--color-cta-solid)] focus-within:bg-[var(--color-bg-surface)] focus-within:ring-2 focus-within:ring-[var(--color-cta-solid)]/20">
            <span className="select-none text-[15px] font-medium text-[var(--color-text-muted)]">
              bragpage.dev/
            </span>
            <input
              id="bragpage-handle-input"
              type="text"
              value={rawHandle}
              onChange={(e) => {
                setRawHandle(e.target.value);
                if (claimedHandle) setClaimedHandle(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleClaim();
              }}
              placeholder="yourname"
              maxLength={40}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full min-w-0 bg-transparent text-[16px] font-semibold text-[var(--color-text-heading)] outline-none placeholder:text-[var(--color-text-muted)]/60 sm:text-[15px]"
            />
          </div>

          <div
            aria-live="polite"
            className="mt-3 flex min-h-[24px] items-center justify-between gap-2"
          >
            {isEmpty ? (
              <span className="text-[13px] text-[var(--color-text-muted)]">
                Type 3–40 lowercase letters, numbers, or hyphens.
              </span>
            ) : isCurrentClaimed ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-success-text)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Reserved <strong>bragpage.dev/{normalized}</strong> for your draft!
                </span>
              </span>
            ) : isValid ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-success-text)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  <strong>bragpage.dev/{normalized}</strong> looks great!
                </span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-brand-accent-text)]">
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isReserved
                    ? `"${normalized}" is a reserved platform route.`
                    : "Use 3–40 lowercase letters, numbers, or hyphens."}
                </span>
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border-hairline)] pt-4">
            <span className="rounded-[7px] bg-[var(--color-bg-pill)] px-2.5 py-1 text-[12.5px] font-medium text-[var(--color-text-secondary)]">
              https://bragpage.dev/{isValid ? normalized : "yourname"}
            </span>
            <button
              type="button"
              onClick={handleClaim}
              disabled={!isValid}
              className="bp-btn-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isCurrentClaimed ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Reserved</span>
                </>
              ) : (
                <>
                  <span>Claim handle</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
