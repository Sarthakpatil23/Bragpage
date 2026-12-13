"use client";

import React, { useId, useState } from "react";
import {
  Check,
  ExternalLink,
  Link2,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import type { EditableLinkTarget } from "@/components/portfolio/vinit/editor-bridge";
import {
  SOCIAL_PLATFORMS,
  SocialPlatformIcon,
} from "@/components/portfolio/vinit/brand-icons";
import type {
  VinitSocialLink,
  VinitTemplateData,
} from "@/templates/vinit-developer";
import { CanvasPopover } from "./canvas-popover";

const NAV_PRESETS = [
  { label: "Top", href: "#top" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Blogs", href: "#blogs" },
  { label: "Achievements", href: "#achievements" },
  { label: "Contact", href: "#contact" },
];

const UNSAFE_PROTOCOL_RE = /^(?:javascript|data|vbscript):/i;

function normalizeHref(
  raw: string,
  options?: { allowEmpty?: boolean; isEmailOnly?: boolean; platform?: VinitSocialLink["platform"] }
): { value: string; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) {
    if (options?.allowEmpty) return { value: "", error: null };
    return {
      value: "",
      error: options?.isEmailOnly
        ? "Enter an email address."
        : "Enter a link URL or remove this item.",
    };
  }

  if (UNSAFE_PROTOCOL_RE.test(trimmed)) {
    return {
      value: trimmed,
      error: "Use an https:// link, mailto: address, or #section anchor.",
    };
  }

  if (options?.isEmailOnly) {
    const cleaned = trimmed.replace(/^mailto:/i, "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      return { value: cleaned, error: "Enter a valid email like name@example.com." };
    }
    return { value: cleaned, error: null };
  }

  if (trimmed.startsWith("#") || trimmed.startsWith("mailto:")) {
    return { value: trimmed, error: null };
  }

  if (
    (options?.platform === "email" || options?.platform === "gmail") &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
  ) {
    return { value: `mailto:${trimmed}`, error: null };
  }

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      new URL(trimmed);
      return { value: trimmed, error: null };
    } catch {
      return { value: trimmed, error: "Enter a valid URL starting with https://." };
    }
  }

  // Bare domain like x.com/handle -> prepend https://
  if (/^[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+(?:\/.*)?$/.test(trimmed)) {
    return { value: `https://${trimmed}`, error: null };
  }

  return {
    value: trimmed,
    error: "Enter a valid URL like https://x.com/yourhandle.",
  };
}

function getHeaderInfo(target: EditableLinkTarget): {
  title: string;
  subtitle?: string;
} {
  switch (target.kind) {
    case "nav":
      return { title: "Edit navigation link" };
    case "hero-social":
      return { title: `Edit ${target.label} link` };
    case "hero-social-add":
      return { title: "Add social link" };
    case "footer-social":
      return { title: `Edit footer ${target.label} link` };
    case "footer-social-add":
      return { title: "Add footer social link" };
    case "project-live":
      return { title: "Project live link" };
    case "project-repo":
      return { title: "GitHub repository" };
    case "project-badge":
      return { title: "Project ribbon badge" };
    case "blog-link":
      return { title: "Article link", subtitle: target.title };
    case "achievement-cert":
      return { title: "Certificate link", subtitle: target.title };
    case "contact-channel": {
      const names = {
        email: "Contact email",
        calHref: "Calendar booking link",
        xHref: "X / Twitter link",
        linkedinHref: "LinkedIn link",
      };
      return { title: names[target.channel] };
    }
  }
}

function getUrlPlaceholder(
  target: EditableLinkTarget,
  platform: VinitSocialLink["platform"]
): string {
  switch (target.kind) {
    case "nav":
      return "#projects or https://...";
    case "hero-social":
    case "hero-social-add":
    case "footer-social":
    case "footer-social-add":
      return (
        SOCIAL_PLATFORMS.find((p) => p.value === platform)?.placeholder ??
        "https://..."
      );
    case "project-live":
      return "https://yourapp.com";
    case "project-repo":
      return "https://github.com/username/repo";
    case "blog-link":
      return "https://medium.com/@you/post";
    case "achievement-cert":
      return "https://drive.google.com/file/...";
    case "contact-channel":
      if (target.channel === "email") return "hello@example.dev";
      if (target.channel === "calHref") return "https://cal.com/yourhandle";
      if (target.channel === "xHref") return "https://x.com/yourhandle";
      return "https://linkedin.com/in/yourhandle";
    case "project-badge":
      return "300+ users, Featured, Winner";
  }
}

export function InlineLinkPopover({
  target,
  anchorEl,
  onClose,
  onMutate,
}: {
  target: EditableLinkTarget;
  anchorEl: HTMLElement | null;
  onClose: () => void;
  onMutate: (
    updater: (prev: VinitTemplateData) => VinitTemplateData
  ) => void;
}) {
  const initialPlatform: VinitSocialLink["platform"] =
    target.kind === "hero-social" || target.kind === "footer-social"
      ? target.platform
      : "x";

  const initialUrl =
    target.kind === "nav" ||
    target.kind === "hero-social" ||
    target.kind === "footer-social" ||
    target.kind === "project-live" ||
    target.kind === "project-repo" ||
    target.kind === "blog-link" ||
    target.kind === "achievement-cert"
      ? target.href
      : target.kind === "contact-channel"
        ? target.value
        : "";

  const [urlValue, setUrlValue] = useState(initialUrl);
  const [labelValue, setLabelValue] = useState(
    target.kind === "nav" ? target.label : ""
  );
  const [platform, setPlatform] =
    useState<VinitSocialLink["platform"]>(initialPlatform);
  const [platformQuery, setPlatformQuery] = useState("");
  const [starsValue, setStarsValue] = useState(
    target.kind === "project-repo" && typeof target.stars === "number"
      ? String(target.stars)
      : ""
  );
  const [badgeValue, setBadgeValue] = useState(
    target.kind === "project-badge" ? target.badge : ""
  );
  const [error, setError] = useState<string | null>(null);

  const urlInputId = useId();
  const labelInputId = useId();
  const platformSelectId = useId();
  const starsInputId = useId();
  const badgeInputId = useId();
  const errorId = useId();

  const header = getHeaderInfo(target);
  const isSocial =
    target.kind === "hero-social" ||
    target.kind === "hero-social-add" ||
    target.kind === "footer-social" ||
    target.kind === "footer-social-add";
  const isAddingSocial =
    target.kind === "hero-social-add" || target.kind === "footer-social-add";
  const isBadge = target.kind === "project-badge";
  const isEmailChannel =
    target.kind === "contact-channel" && target.channel === "email";

  const canRemove =
    target.kind === "nav" ||
    target.kind === "hero-social" ||
    target.kind === "footer-social" ||
    target.kind === "project-live" ||
    target.kind === "project-badge" ||
    target.kind === "achievement-cert";

  const removeLabel =
    target.kind === "project-badge"
      ? "Clear badge"
      : target.kind === "project-live"
        ? "Remove live link"
        : target.kind === "achievement-cert"
          ? "Remove link"
          : "Remove";

  const previewHref = (() => {
    if (isBadge) return null;
    const trimmed = urlValue.trim();
    if (!trimmed) return null;
    if (isEmailChannel) return `mailto:${trimmed.replace(/^mailto:/i, "")}`;
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      return trimmed;
    }
    return null;
  })();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (target.kind === "project-badge") {
      const cleanBadge = badgeValue.trim();
      onMutate((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === target.projectId
            ? { ...p, badge: cleanBadge || undefined }
            : p
        ),
      }));
      onClose();
      return;
    }

    if (target.kind === "nav") {
      const cleanLabel = labelValue.trim();
      if (!cleanLabel) {
        setError("Enter a label for this navigation link.");
        return;
      }
      const norm = normalizeHref(urlValue, { allowEmpty: false });
      if (norm.error) {
        setError(norm.error);
        return;
      }
      onMutate((prev) => ({
        ...prev,
        navLinks: prev.navLinks.map((item, i) =>
          i === target.index ? { label: cleanLabel, href: norm.value } : item
        ),
      }));
      onClose();
      return;
    }

    const allowEmpty =
      target.kind === "project-live" ||
      target.kind === "project-repo" ||
      target.kind === "blog-link" ||
      target.kind === "achievement-cert" ||
      target.kind === "contact-channel";

    const norm = normalizeHref(urlValue, {
      allowEmpty,
      isEmailOnly: isEmailChannel,
      platform: isSocial ? platform : undefined,
    });
    if (norm.error) {
      setError(norm.error);
      return;
    }

    const platformLabel =
      SOCIAL_PLATFORMS.find((p) => p.value === platform)?.label ?? platform;

    switch (target.kind) {
      case "hero-social":
        onMutate((prev) => ({
          ...prev,
          hero: {
            ...prev.hero,
            socials: prev.hero.socials.map((s, i) =>
              i === target.index
                ? { platform, label: platformLabel, href: norm.value }
                : s
            ),
          },
        }));
        break;
      case "hero-social-add":
        onMutate((prev) => ({
          ...prev,
          hero: {
            ...prev.hero,
            socials: [
              ...prev.hero.socials,
              { platform, label: platformLabel, href: norm.value },
            ],
          },
        }));
        break;
      case "footer-social":
        onMutate((prev) => ({
          ...prev,
          footer: {
            ...prev.footer,
            socials: prev.footer.socials.map((s, i) =>
              i === target.index
                ? { platform, label: platformLabel, href: norm.value }
                : s
            ),
          },
        }));
        break;
      case "footer-social-add":
        onMutate((prev) => ({
          ...prev,
          footer: {
            ...prev.footer,
            socials: [
              ...prev.footer.socials,
              { platform, label: platformLabel, href: norm.value },
            ],
          },
        }));
        break;
      case "project-live":
        onMutate((prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === target.projectId
              ? { ...p, liveHref: norm.value || undefined }
              : p
          ),
        }));
        break;
      case "project-repo": {
        const parsedStars = starsValue.trim()
          ? Math.max(0, Number.parseInt(starsValue, 10))
          : undefined;
        onMutate((prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === target.projectId
              ? {
                  ...p,
                  repoHref: norm.value,
                  stars: Number.isNaN(parsedStars) ? undefined : parsedStars,
                }
              : p
          ),
        }));
        break;
      }
      case "blog-link":
        onMutate((prev) => ({
          ...prev,
          blogs: prev.blogs.map((b) =>
            b.id === target.blogId ? { ...b, href: norm.value } : b
          ),
        }));
        break;
      case "achievement-cert":
        onMutate((prev) => ({
          ...prev,
          achievements: prev.achievements.map((a) =>
            a.id === target.achievementId
              ? { ...a, certificateUrl: norm.value || undefined }
              : a
          ),
        }));
        break;
      case "contact-channel":
        onMutate((prev) => ({
          ...prev,
          contact: {
            ...prev.contact,
            [target.channel]: norm.value,
          },
        }));
        break;
    }

    onClose();
  };

  const handleRemove = () => {
    switch (target.kind) {
      case "nav":
        onMutate((prev) => ({
          ...prev,
          navLinks: prev.navLinks.filter((_, i) => i !== target.index),
        }));
        break;
      case "hero-social":
        onMutate((prev) => ({
          ...prev,
          hero: {
            ...prev.hero,
            socials: prev.hero.socials.filter((_, i) => i !== target.index),
          },
        }));
        break;
      case "footer-social":
        onMutate((prev) => ({
          ...prev,
          footer: {
            ...prev.footer,
            socials: prev.footer.socials.filter((_, i) => i !== target.index),
          },
        }));
        break;
      case "project-live":
        onMutate((prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === target.projectId ? { ...p, liveHref: undefined } : p
          ),
        }));
        break;
      case "project-badge":
        onMutate((prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === target.projectId ? { ...p, badge: undefined } : p
          ),
        }));
        break;
      case "achievement-cert":
        onMutate((prev) => ({
          ...prev,
          achievements: prev.achievements.map((a) =>
            a.id === target.achievementId
              ? { ...a, certificateUrl: undefined }
              : a
          ),
        }));
        break;
    }
    onClose();
  };

  return (
    <CanvasPopover
      anchorEl={anchorEl}
      ariaLabel={header.title}
      width={312}
      onClose={onClose}
    >
      <form onSubmit={handleSave} className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]">
              {isSocial ? (
                <SocialPlatformIcon platform={platform} className="h-3.5 w-3.5" />
              ) : isBadge ? (
                <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[12.5px] font-semibold text-[var(--color-text-heading)]">
                {header.title}
              </p>
              {header.subtitle && (
                <p className="truncate text-[10.5px] text-[var(--color-text-muted)]">
                  {header.subtitle}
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

        {/* Visual Searchable Social & App Icon Picker */}
        {isSocial && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={platformSelectId}
                className="block text-[11px] font-medium text-[var(--color-text-secondary)]"
              >
                Platform
              </label>
              <span className="text-[10.5px] font-medium text-[var(--color-text-heading)]">
                {SOCIAL_PLATFORMS.find((p) => p.value === platform)?.label}
              </span>
            </div>
            <input
              id={platformSelectId}
              type="text"
              value={platformQuery}
              onChange={(e) => setPlatformQuery(e.target.value)}
              placeholder="Filter platforms (Slack, Calendly, Discord…)"
              className="ed-field h-7 px-2 text-[11.5px]"
            />
            <div className="bp-scroll grid max-h-[126px] grid-cols-6 gap-1 overflow-y-auto rounded-[8px] border border-[var(--ed-border)] bg-[var(--ed-panel-bg)] p-1.5">
              {SOCIAL_PLATFORMS.filter((p) => {
                const q = platformQuery.trim().toLowerCase();
                if (!q) return true;
                return (
                  p.label.toLowerCase().includes(q) ||
                  p.value.toLowerCase().includes(q)
                );
              }).map((p) => {
                const selected = p.value === platform;
                return (
                  <button
                    key={p.value}
                    type="button"
                    title={p.label}
                    aria-label={p.label}
                    aria-pressed={selected}
                    onClick={() => setPlatform(p.value)}
                    className={`ed-press flex h-8 cursor-pointer items-center justify-center rounded-[6px] border transition-colors ${
                      selected
                        ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--color-text-heading)]"
                        : "border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--ed-surface)] hover:text-[var(--color-text-heading)]"
                    }`}
                  >
                    <SocialPlatformIcon platform={p.value} className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Nav Link Label */}
        {target.kind === "nav" && (
          <div className="space-y-1">
            <label
              htmlFor={labelInputId}
              className="block text-[11px] font-medium text-[var(--color-text-secondary)]"
            >
              Label
            </label>
            <input
              id={labelInputId}
              type="text"
              value={labelValue}
              onChange={(e) => {
                setLabelValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Projects"
              className="ed-field h-8 px-2.5"
            />
          </div>
        )}

        {/* Badge Text Input OR URL/Email Input */}
        {isBadge ? (
          <div className="space-y-1">
            <label
              htmlFor={badgeInputId}
              className="block text-[11px] font-medium text-[var(--color-text-secondary)]"
            >
              Badge text
            </label>
            <input
              id={badgeInputId}
              type="text"
              maxLength={24}
              value={badgeValue}
              onChange={(e) => setBadgeValue(e.target.value)}
              placeholder="300+ users"
              className="ed-field h-8 px-2.5"
            />
            <p className="text-[10.5px] text-[var(--color-text-muted)]">
              Leave blank to hide the corner ribbon.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={urlInputId}
                className="block text-[11px] font-medium text-[var(--color-text-secondary)]"
              >
                {isEmailChannel ? "Email address" : "Link URL"}
              </label>
              {previewHref && (
                <a
                  href={previewHref}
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
              id={urlInputId}
              type={isEmailChannel ? "email" : "text"}
              value={urlValue}
              onChange={(e) => {
                setUrlValue(e.target.value);
                if (error) setError(null);
              }}
              placeholder={getUrlPlaceholder(target, platform)}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? errorId : undefined}
              className="ed-field h-8 px-2.5 font-mono text-[12px]"
            />
          </div>
        )}

        {/* Quick Section Anchor Presets for Navbar */}
        {target.kind === "nav" && (
          <div className="flex flex-wrap gap-1">
            {NAV_PRESETS.map((preset) => (
              <button
                key={preset.href}
                type="button"
                onClick={() => {
                  setUrlValue(preset.href);
                  if (!labelValue.trim() || labelValue === "Link") {
                    setLabelValue(preset.label);
                  }
                }}
                className={`cursor-pointer rounded-md border px-1.5 py-0.5 font-mono text-[10px] transition-colors ${
                  urlValue === preset.href
                    ? "border-[var(--ed-selection)] bg-[var(--ed-selection-tint)] text-[var(--ed-selection)]"
                    : "border-[var(--ed-border)] bg-[var(--ed-panel-bg)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                }`}
              >
                {preset.href}
              </button>
            ))}
          </div>
        )}

        {/* Optional Stars Input for Project Repo */}
        {target.kind === "project-repo" && (
          <div className="space-y-1">
            <label
              htmlFor={starsInputId}
              className="flex items-center gap-1 text-[11px] font-medium text-[var(--color-text-secondary)]"
            >
              <Star className="h-3 w-3" aria-hidden="true" />
              <span>GitHub stars</span>
              <span className="ml-auto text-[10px] font-normal text-[var(--color-text-muted)]">
                Optional
              </span>
            </label>
            <input
              id={starsInputId}
              type="number"
              min={0}
              inputMode="numeric"
              value={starsValue}
              onChange={(e) => setStarsValue(e.target.value)}
              placeholder="28"
              className="ed-field h-8 px-2.5 font-mono text-[12px]"
            />
          </div>
        )}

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
          {canRemove ? (
            <button
              type="button"
              onClick={handleRemove}
              className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[11.5px] font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
            >
              <Trash2 className="h-3 w-3" aria-hidden="true" />
              <span>{removeLabel}</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onClose}
              className="ed-press h-7 cursor-pointer rounded-md border border-[var(--ed-border)] px-2.5 text-[11.5px] font-medium text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--ed-hover)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="ed-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md bg-[var(--color-cta-solid)] px-2.5 text-[11.5px] font-medium text-white transition-colors hover:brightness-110"
            >
              <Check className="h-3 w-3" aria-hidden="true" />
              <span>{isAddingSocial ? "Add link" : "Save"}</span>
            </button>
          </div>
        </div>
      </form>
    </CanvasPopover>
  );
}
