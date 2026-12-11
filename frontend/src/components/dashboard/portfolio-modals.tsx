"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2, Moon, Sun } from "lucide-react";
import { ApiError } from "@/lib/api";
import { PortfolioSummary, ThemeMode } from "@/lib/portfolios";
import { CreateModalDefaults, useDashboard } from "./dashboard-provider";
import { ModalDialog } from "./modal-dialog";

const ACCENT_SWATCHES = [
  { name: "Indigo", hex: "#4338ca" },
  { name: "Coral", hex: "#ff4d1a" },
  { name: "Emerald", hex: "#059669" },
  { name: "Sky", hex: "#0284c7" },
  { name: "Amber", hex: "#d97706" },
  { name: "Rose", hex: "#e11d48" },
];

function CreatePortfolioForm({
  defaultTitle,
  defaultSlug,
  username,
  defaults,
  onCancel,
  onCreate,
}: {
  defaultTitle: string;
  defaultSlug: string;
  username: string;
  defaults: CreateModalDefaults;
  onCancel: () => void;
  onCreate: ReturnType<typeof useDashboard>["handleCreatePortfolio"];
}) {
  const router = useRouter();
  const [title, setTitle] = useState(defaultTitle);
  const [slug, setSlug] = useState(defaultSlug);
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    defaults.theme_mode ?? "dark"
  );
  const [accentColor, setAccentColor] = useState(
    defaults.accent_color ?? "#4338ca"
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Give your portfolio a title.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreate({
        title: trimmedTitle,
        slug: slug.trim() ? slug.trim().toLowerCase() : undefined,
        theme_mode: themeMode,
        accent_color: accentColor,
        theme_preset: defaults.theme_preset ?? `minimal-${themeMode}`,
      });
      onCancel();
      router.push(`/editor/${created.id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.detail);
      } else {
        setError("Failed to create portfolio. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form method="post" onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[10px] border border-[var(--color-error-border)]/40 bg-[var(--color-error-tint)] px-3 py-2.5 text-[13px] text-[var(--color-error-text)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div>
        <label
          htmlFor="new-portfolio-title"
          className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-heading)]"
        >
          Portfolio title
        </label>
        <input
          id="new-portfolio-title"
          name="title"
          type="text"
          required
          autoFocus
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Software Engineer Portfolio"
          className="bp-input"
        />
      </div>

      <div>
        <label
          htmlFor="new-portfolio-slug"
          className="block text-[13px] font-semibold text-[var(--color-text-heading)]"
        >
          Public URL slug{" "}
          <span className="font-normal text-[var(--color-text-muted)]">
            (optional — auto-generated if blank)
          </span>
        </label>
        <div className="mt-1.5 flex min-h-[44px] items-center rounded-[10px] border border-[var(--color-border-subtle)] bg-[var(--color-bg-surface)] px-3 focus-within:border-[var(--color-cta-solid)] focus-within:ring-[3px] focus-within:ring-[var(--color-cta-solid)]/20">
          <span className="select-none text-[14px] text-[var(--color-text-muted)]">
            bragpage.dev/
          </span>
          <input
            id="new-portfolio-slug"
            name="slug"
            type="text"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            maxLength={40}
            value={slug}
            onChange={(e) =>
              setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"))
            }
            placeholder={username}
            className="w-full min-w-0 bg-transparent text-[16px] font-medium text-[var(--color-text-heading)] outline-none placeholder:text-[var(--color-text-muted)]/60"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <div>
          <span className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-heading)]">
            Canvas mode
          </span>
          <div className="grid grid-cols-2 gap-1.5 rounded-[10px] border border-[var(--dash-card-border)] bg-[var(--color-bg-subtle)] p-1">
            <button
              type="button"
              onClick={() => setThemeMode("dark")}
              aria-pressed={themeMode === "dark"}
              className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                themeMode === "dark"
                  ? "bg-[var(--color-bg-surface)] text-[var(--color-text-heading)] shadow-xs"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => setThemeMode("light")}
              aria-pressed={themeMode === "light"}
              className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium transition-colors ${
                themeMode === "light"
                  ? "bg-[var(--color-bg-surface)] text-[var(--color-text-heading)] shadow-xs"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Light</span>
            </button>
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-heading)]">
            Accent color
          </span>
          <div className="flex h-[42px] items-center gap-2">
            {ACCENT_SWATCHES.map((swatch) => {
              const selected = accentColor === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => setAccentColor(swatch.hex)}
                  aria-label={swatch.name}
                  aria-pressed={selected}
                  style={{ backgroundColor: swatch.hex }}
                  className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-white transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cta-solid)] ${
                    selected
                      ? "ring-2 ring-[var(--color-text-heading)] ring-offset-2 ring-offset-[var(--color-bg-surface)]"
                      : ""
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-[var(--color-border-hairline)] pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="bp-btn-secondary bp-btn-sm"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="bp-btn-primary bp-btn-sm"
        >
          {submitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Creating…</span>
            </>
          ) : (
            <span>Create draft</span>
          )}
        </button>
      </div>
    </form>
  );
}

export function CreatePortfolioModal() {
  const {
    user,
    portfolios,
    createModalOpen,
    createDefaults,
    closeCreateModal,
    handleCreatePortfolio,
  } = useDashboard();

  const defaultTitle =
    createDefaults.title ??
    (portfolios.length === 0
      ? `${user.display_name || user.username}'s Portfolio`
      : `Portfolio #${portfolios.length + 1}`);
  const defaultSlug = portfolios.length === 0 ? user.username : "";

  return (
    <ModalDialog
      open={createModalOpen}
      onClose={closeCreateModal}
      title="New portfolio"
      description="Create a fresh draft saved straight to your Neon Postgres workspace."
    >
      <CreatePortfolioForm
        defaultTitle={defaultTitle}
        defaultSlug={defaultSlug}
        username={user.username}
        defaults={createDefaults}
        onCancel={closeCreateModal}
        onCreate={handleCreatePortfolio}
      />
    </ModalDialog>
  );
}

function RenamePortfolioForm({
  target,
  onCancel,
  onRename,
}: {
  target: PortfolioSummary;
  onCancel: () => void;
  onRename: (id: string, title: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(target.title);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title cannot be empty.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onRename(target.id, trimmed);
      onCancel();
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Could not rename portfolio."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form method="post" onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[10px] border border-[var(--color-error-border)]/40 bg-[var(--color-error-tint)] px-3 py-2.5 text-[13px] text-[var(--color-error-text)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      <div>
        <label
          htmlFor="rename-portfolio-title"
          className="mb-1.5 block text-[13px] font-semibold text-[var(--color-text-heading)]"
        >
          New title
        </label>
        <input
          id="rename-portfolio-title"
          name="title"
          type="text"
          required
          autoFocus
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="bp-input"
        />
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-[var(--color-border-hairline)] pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="bp-btn-secondary bp-btn-sm"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="bp-btn-primary bp-btn-sm"
        >
          {saving ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Saving…</span>
            </>
          ) : (
            <span>Save name</span>
          )}
        </button>
      </div>
    </form>
  );
}

export function RenamePortfolioModal() {
  const { renameTarget, setRenameTarget, handleRenamePortfolio } =
    useDashboard();

  return (
    <ModalDialog
      open={renameTarget !== null}
      onClose={() => setRenameTarget(null)}
      title="Rename portfolio"
    >
      {renameTarget ? (
        <RenamePortfolioForm
          key={renameTarget.id}
          target={renameTarget}
          onCancel={() => setRenameTarget(null)}
          onRename={handleRenamePortfolio}
        />
      ) : null}
    </ModalDialog>
  );
}

export function DeletePortfolioModal() {
  const { deleteTarget, setDeleteTarget, handleDeletePortfolio } =
    useDashboard();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError(null);
    try {
      await handleDeletePortfolio(deleteTarget.id);
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.detail : "Could not delete portfolio."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ModalDialog
      open={deleteTarget !== null}
      onClose={() => setDeleteTarget(null)}
      title="Delete portfolio?"
      description={
        deleteTarget
          ? `This permanently deletes "${deleteTarget.title}" (bragpage.dev/${deleteTarget.slug}) from your workspace.`
          : undefined
      }
    >
      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-[10px] border border-[var(--color-error-border)]/40 bg-[var(--color-error-tint)] px-3 py-2.5 text-[13px] text-[var(--color-error-text)]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
      <div className="flex items-center justify-end gap-2 border-t border-[var(--color-border-hairline)] pt-4">
        <button
          type="button"
          autoFocus
          onClick={() => setDeleteTarget(null)}
          className="bp-btn-secondary bp-btn-sm"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={deleting}
          className="inline-flex h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-[9px] bg-[#dc2626] px-3.5 text-[13.5px] font-medium text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {deleting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Deleting…</span>
            </>
          ) : (
            <span>Delete portfolio</span>
          )}
        </button>
      </div>
    </ModalDialog>
  );
}
