"use client";

import React, { useId, useState } from "react";
import {
  Check,
  ExternalLink,
  Loader2,
  RefreshCw,
  Unlink,
  X,
} from "lucide-react";
import { GitHubIcon, LeetCodeIcon } from "@/components/portfolio/vinit/brand-icons";
import type { VinitActivityData } from "@/templates/vinit-developer";
import { CanvasPopover } from "./canvas-popover";

export function ActivityConnectPopover({
  platform,
  activity,
  anchorEl,
  onClose,
  onConnect,
  onDisconnect,
}: {
  platform: "github" | "leetcode";
  activity: VinitActivityData;
  anchorEl: HTMLElement | null;
  onClose: () => void;
  onConnect: (
    profile: string,
    refresh?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  onDisconnect: () => void;
}) {
  const currentUsername =
    platform === "github" ? activity.githubUsername : activity.leetcodeUsername;
  const currentUrl =
    platform === "github" ? activity.githubUrl : activity.leetcodeUrl;
  const syncedAt =
    platform === "github" ? activity.githubSyncedAt : activity.leetcodeSyncedAt;

  const [profileInput, setProfileInput] = useState(
    currentUrl || currentUsername || ""
  );
  const [loading, setLoading] = useState<"update" | "refresh" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inputId = useId();
  const errorId = useId();

  const label = platform === "github" ? "GitHub" : "LeetCode";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = profileInput.trim();
    if (!trimmed) {
      setError(`Enter a ${label} profile link or username.`);
      return;
    }
    setError(null);
    setLoading("update");
    const res = await onConnect(trimmed, true);
    setLoading(null);
    if (!res.ok) {
      setError(res.error || `Unable to load ${label} activity.`);
      return;
    }
    onClose();
  };

  const handleRefresh = async () => {
    if (!currentUsername) return;
    setError(null);
    setLoading("refresh");
    const res = await onConnect(currentUsername, true);
    setLoading(null);
    if (!res.ok) {
      setError(res.error || `Unable to refresh ${label} activity.`);
      return;
    }
    onClose();
  };

  const formattedSync = syncedAt
    ? new Intl.DateTimeFormat(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }).format(new Date(syncedAt))
    : null;

  return (
    <CanvasPopover
      anchorEl={anchorEl}
      ariaLabel={`Manage ${label} heatmap`}
      width={316}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]">
              {platform === "github" ? (
                <GitHubIcon className="h-3.5 w-3.5" />
              ) : (
                <LeetCodeIcon className="h-3.5 w-3.5" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-[var(--color-text-heading)]">
                {label} heatmap
              </p>
              {formattedSync && (
                <p className="text-[10.5px] text-[var(--color-text-muted)]">
                  Synced {formattedSync}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close popover"
            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--ed-hover)] hover:text-[var(--color-text-primary)]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor={inputId}
              className="block text-[11px] font-medium text-[var(--color-text-secondary)]"
            >
              Profile link or username
            </label>
            {currentUrl && (
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[var(--ed-selection)] hover:underline"
              >
                <span>Open</span>
                <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
              </a>
            )}
          </div>
          <input
            id={inputId}
            type="text"
            value={profileInput}
            onChange={(e) => {
              setProfileInput(e.target.value);
              if (error) setError(null);
            }}
            placeholder={
              platform === "github"
                ? "github.com/octocat"
                : "leetcode.com/u/username"
            }
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="ed-field h-8 px-2.5 font-mono text-[12px]"
          />
        </div>

        {error && (
          <p
            id={errorId}
            role="alert"
            className="text-[11px] font-medium text-rose-500"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onDisconnect();
              onClose();
            }}
            className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
          >
            <Unlink className="h-3 w-3" aria-hidden="true" />
            <span>Disconnect</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={loading !== null}
              onClick={() => void handleRefresh()}
              aria-label={`Refresh ${label} heatmap`}
              title="Refresh live data"
              className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[var(--ed-border)] px-2 text-[11.5px] font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--ed-hover)] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3 w-3 ${loading === "refresh" ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>

            <button
              type="submit"
              disabled={loading !== null}
              className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-[var(--color-cta-solid)] px-2.5 text-[11.5px] font-medium text-white transition-colors hover:brightness-110 disabled:opacity-60"
            >
              {loading === "update" ? (
                <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
              ) : (
                <Check className="h-3 w-3" aria-hidden="true" />
              )}
              <span>Update</span>
            </button>
          </div>
        </div>
      </form>
    </CanvasPopover>
  );
}
