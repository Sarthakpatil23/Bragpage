"use client";

import React, {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Check, ChevronDown, Search, X } from "lucide-react";

type DropdownOrigin =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

interface DropdownCoords {
  top: number;
  left: number;
  width?: number;
  origin: DropdownOrigin;
}

const CLOSE_MS = 145;
const VIEWPORT_MARGIN = 10;
const TRIGGER_GAP = 6;

function computePosition(
  trigger: HTMLElement,
  panel: HTMLElement | null,
  align: "start" | "end",
  minWidth: number,
  matchTriggerWidth: boolean
): DropdownCoords {
  const tr = trigger.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const targetWidth = matchTriggerWidth
    ? Math.max(tr.width, minWidth)
    : Math.max(panel?.offsetWidth ?? minWidth, minWidth);
  const panelHeight = panel?.offsetHeight ?? 200;

  const spaceBelow = vh - tr.bottom - TRIGGER_GAP - VIEWPORT_MARGIN;
  const spaceAbove = tr.top - TRIGGER_GAP - VIEWPORT_MARGIN;
  const flipUp = spaceBelow < panelHeight && spaceAbove > spaceBelow;

  const rawTop = flipUp
    ? tr.top - panelHeight - TRIGGER_GAP
    : tr.bottom + TRIGGER_GAP;
  const top = Math.max(
    VIEWPORT_MARGIN,
    Math.min(rawTop, vh - panelHeight - VIEWPORT_MARGIN)
  );

  const rawLeft = align === "end" ? tr.right - targetWidth : tr.left;
  const left = Math.max(
    VIEWPORT_MARGIN,
    Math.min(rawLeft, vw - targetWidth - VIEWPORT_MARGIN)
  );

  const origin: DropdownOrigin = flipUp
    ? align === "end"
      ? "bottom-right"
      : "bottom-left"
    : align === "end"
      ? "top-right"
      : "top-left";

  return {
    top,
    left,
    width: matchTriggerWidth ? targetWidth : undefined,
    origin,
  };
}

function useDropdownPortal({
  open,
  onClose,
  triggerRef,
  panelRef,
  align,
  minWidth,
  matchTriggerWidth,
}: {
  open: boolean;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  panelRef: React.RefObject<HTMLDivElement | null>;
  align: "start" | "end";
  minWidth: number;
  matchTriggerWidth: boolean;
}) {
  const [rendered, setRendered] = useState(false);
  const [phase, setPhase] = useState<"pre" | "open" | "closing">("pre");
  const [coords, setCoords] = useState<DropdownCoords>({
    top: -9999,
    left: -9999,
    origin: align === "end" ? "top-right" : "top-left",
  });

  // Mount when opening, animate out before unmounting when closing
  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let timer = 0;

    if (open) {
      raf1 = requestAnimationFrame(() => {
        setRendered(true);
        setPhase("pre");
        raf2 = requestAnimationFrame(() => {
          if (triggerRef.current) {
            setCoords(
              computePosition(
                triggerRef.current,
                panelRef.current,
                align,
                minWidth,
                matchTriggerWidth
              )
            );
          }
          setPhase("open");
        });
      });
    } else if (rendered) {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      raf1 = requestAnimationFrame(() => {
        if (reduced) {
          setRendered(false);
          setPhase("pre");
          return;
        }
        setPhase("closing");
        timer = window.setTimeout(() => {
          setRendered(false);
          setPhase("pre");
        }, CLOSE_MS);
      });
    }

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearTimeout(timer);
    };
  }, [open, rendered, triggerRef, panelRef, align, minWidth, matchTriggerWidth]);

  // Keep position accurate on resize/scroll while open
  useLayoutEffect(() => {
    if (!rendered || !open) return;
    const sync = () => {
      if (!triggerRef.current) return;
      setCoords(
        computePosition(
          triggerRef.current,
          panelRef.current,
          align,
          minWidth,
          matchTriggerWidth
        )
      );
    };
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, true);
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync, true);
    };
  }, [rendered, open, triggerRef, panelRef, align, minWidth, matchTriggerWidth]);

  // Outside pointer dismissal
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target)) return;
      if (panelRef.current?.contains(target)) return;
      onClose();
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [open, onClose, triggerRef, panelRef]);

  return { rendered, phase, coords };
}

/* -------------------------------------------------------------------------- */
/*  1. Universal DropdownMenu (Action / Command Menus)                        */
/* -------------------------------------------------------------------------- */

export type DropdownMenuItem =
  | { type: "separator"; id?: string }
  | {
      type?: "action";
      id: string;
      label: string;
      icon?: React.ReactNode;
      shortcut?: string;
      danger?: boolean;
      disabled?: boolean;
      keepOpen?: boolean;
      onSelect: () => void;
    }
  | {
      type: "link";
      id: string;
      label: string;
      href: string;
      icon?: React.ReactNode;
      external?: boolean;
      disabled?: boolean;
    };

export interface DropdownMenuTriggerProps {
  ref: React.RefObject<HTMLButtonElement | null>;
  id: string;
  open: boolean;
  onClick: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
}

export interface DropdownMenuProps {
  trigger: (props: DropdownMenuTriggerProps) => React.ReactNode;
  header?: React.ReactNode;
  items: DropdownMenuItem[];
  align?: "start" | "end";
  minWidth?: number;
  tone?: "auto" | "dark";
  ariaLabel?: string;
}

export function DropdownMenu({
  trigger,
  header,
  items,
  align = "end",
  minWidth = 196,
  tone = "auto",
  ariaLabel,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const enterWithKeyboardRef = useRef(false);
  const triggerId = useId();
  const menuId = useId();

  const actionableIndices = useMemo(() => {
    const out: number[] = [];
    items.forEach((item, idx) => {
      if (item.type !== "separator" && !item.disabled) {
        out.push(idx);
      }
    });
    return out;
  }, [items]);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    setActiveIndex(-1);
    if (restoreFocus) {
      requestAnimationFrame(() => triggerRef.current?.focus());
    }
  }, []);

  const { rendered, phase, coords } = useDropdownPortal({
    open,
    onClose: () => closeMenu(false),
    triggerRef,
    panelRef,
    align,
    minWidth,
    matchTriggerWidth: false,
  });

  // Move focus into menu on keyboard open
  useEffect(() => {
    if (!open || phase !== "open") return;
    if (enterWithKeyboardRef.current && actionableIndices.length > 0) {
      enterWithKeyboardRef.current = false;
      const first = actionableIndices[0];
      setActiveIndex(first);
      itemRefs.current[first]?.focus({ preventScroll: true });
    }
  }, [open, phase, actionableIndices]);

  // Global keyboard handler while menu is open
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu(true);
        return;
      }
      if (e.key === "Tab") {
        closeMenu(false);
        return;
      }
      if (actionableIndices.length === 0) return;

      if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const currPos = actionableIndices.indexOf(activeIndex);
        let nextIdx: number;
        if (e.key === "Home") {
          nextIdx = actionableIndices[0];
        } else if (e.key === "End") {
          nextIdx = actionableIndices[actionableIndices.length - 1];
        } else if (e.key === "ArrowDown") {
          nextIdx =
            currPos < 0
              ? actionableIndices[0]
              : actionableIndices[(currPos + 1) % actionableIndices.length];
        } else {
          nextIdx =
            currPos < 0
              ? actionableIndices[actionableIndices.length - 1]
              : actionableIndices[
                  (currPos - 1 + actionableIndices.length) %
                    actionableIndices.length
                ];
        }
        setActiveIndex(nextIdx);
        itemRefs.current[nextIdx]?.focus({ preventScroll: true });
        return;
      }

      // Single-character typeahead
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const needle = e.key.toLowerCase();
        const currPos = Math.max(0, actionableIndices.indexOf(activeIndex));
        for (let step = 1; step <= actionableIndices.length; step++) {
          const idx =
            actionableIndices[(currPos + step) % actionableIndices.length];
          const item = items[idx];
          if (
            item &&
            item.type !== "separator" &&
            item.label.toLowerCase().startsWith(needle)
          ) {
            setActiveIndex(idx);
            itemRefs.current[idx]?.focus({ preventScroll: true });
            break;
          }
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, activeIndex, actionableIndices, items, closeMenu]);

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      enterWithKeyboardRef.current = true;
      setOpen(true);
    } else if (e.key === "Enter" || e.key === " ") {
      enterWithKeyboardRef.current = true;
    }
  };

  return (
    <>
      {trigger({
        ref: triggerRef,
        id: triggerId,
        open,
        onClick: () => setOpen((prev) => !prev),
        onKeyDown: handleTriggerKeyDown,
        "aria-haspopup": "menu",
        "aria-expanded": open,
        "aria-controls": open ? menuId : undefined,
      })}

      {rendered &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panelRef}
            id={menuId}
            role="menu"
            aria-label={ariaLabel}
            aria-labelledby={ariaLabel ? undefined : triggerId}
            data-origin={coords.origin}
            data-tone={tone}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              minWidth: `${minWidth}px`,
              zIndex: 80,
            }}
            className={`bp-dropdown p-[5px] ${
              phase === "open"
                ? "is-open"
                : phase === "closing"
                  ? "is-closing"
                  : ""
            }`}
          >
            {header && (
              <>
                <div className="px-2.5 py-2">{header}</div>
                <hr
                  aria-hidden="true"
                  className="my-1 border-[var(--color-border-hairline)]"
                />
              </>
            )}

            <div className="space-y-0.5">
              {items.map((item, idx) => {
                if (item.type === "separator") {
                  return (
                    <hr
                      key={item.id ?? `sep-${idx}`}
                      aria-hidden="true"
                      className="my-1 border-[var(--color-border-hairline)]"
                    />
                  );
                }

                const highlighted = activeIndex === idx;

                if (item.type === "link") {
                  const commonProps = {
                    role: "menuitem" as const,
                    tabIndex: -1,
                    "data-highlighted": highlighted ? "true" : undefined,
                    onPointerMove: () => setActiveIndex(idx),
                    onClick: () => closeMenu(false),
                    className: "bp-dropdown-item",
                  };

                  const content = (
                    <>
                      <span
                        className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-[var(--color-text-muted)]"
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {item.label}
                      </span>
                    </>
                  );

                  if (item.external) {
                    return (
                      <a
                        key={item.id}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        {...commonProps}
                      >
                        {content}
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={item.id}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      href={item.href}
                      {...commonProps}
                    >
                      {content}
                    </Link>
                  );
                }

                return (
                  <button
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    disabled={item.disabled}
                    data-highlighted={highlighted ? "true" : undefined}
                    data-danger={item.danger ? "true" : undefined}
                    onPointerMove={() => !item.disabled && setActiveIndex(idx)}
                    onClick={() => {
                      item.onSelect();
                      if (!item.keepOpen) {
                        closeMenu(false);
                      }
                    }}
                    className="bp-dropdown-item"
                  >
                    {item.icon !== undefined && (
                      <span
                        className={`inline-flex h-4 w-4 shrink-0 items-center justify-center ${
                          item.danger ? "" : "text-[var(--color-text-muted)]"
                        }`}
                        aria-hidden="true"
                      >
                        {item.icon}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate">
                      {item.label}
                    </span>
                    {item.shortcut && (
                      <kbd
                        aria-hidden="true"
                        className="ml-2 shrink-0 rounded border border-[var(--dash-card-border)] bg-[var(--dash-pill-bg)] px-1 py-0.5 font-mono text-[10px] leading-none text-[var(--color-text-muted)]"
                      >
                        {item.shortcut}
                      </kbd>
                    )}
                  </button>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  2. Universal DropdownSelect (Replaces Raw <select> Everywhere)            */
/* -------------------------------------------------------------------------- */

export interface DropdownSelectOption<T extends string = string> {
  value: T;
  label: string;
  icon?: React.ReactNode;
  description?: string;
  disabled?: boolean;
}

export interface DropdownSelectProps<T extends string = string> {
  id?: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<DropdownSelectOption<T>>;
  ariaLabel?: string;
  placeholder?: string;
  variant?: "button" | "field" | "bubble";
  align?: "start" | "end";
  matchTriggerWidth?: boolean;
  minWidth?: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  preserveEditorSelection?: boolean;
  className?: string;
}

export function DropdownSelect<T extends string = string>({
  id,
  value,
  onChange,
  options,
  ariaLabel,
  placeholder = "Select…",
  variant = "button",
  align = "start",
  matchTriggerWidth = true,
  minWidth = 156,
  searchable = false,
  searchPlaceholder = "Search…",
  preserveEditorSelection = false,
  className = "",
}: DropdownSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightedIdx, setHighlightedIdx] = useState<number>(0);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const generatedId = useId();
  const listboxId = useId();
  const triggerId = id ?? generatedId;

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  const visibleOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!searchable || !q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        o.value.toLowerCase().includes(q) ||
        (o.description?.toLowerCase().includes(q) ?? false)
    );
  }, [options, searchable, query]);

  const closeSelect = useCallback(
    (restoreFocus = false) => {
      setOpen(false);
      setQuery("");
      if (restoreFocus && !preserveEditorSelection) {
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    },
    [preserveEditorSelection]
  );

  const openSelect = useCallback(() => {
    const selectedIndex = options.findIndex((o) => o.value === value);
    setHighlightedIdx(selectedIndex >= 0 ? selectedIndex : 0);
    setQuery("");
    setOpen(true);
  }, [options, value]);

  const tone: "auto" | "dark" = variant === "bubble" ? "dark" : "auto";

  const { rendered, phase, coords } = useDropdownPortal({
    open,
    onClose: () => closeSelect(false),
    triggerRef,
    panelRef,
    align,
    minWidth,
    matchTriggerWidth,
  });

  // Focus search input (if searchable) and scroll selected option into view on open
  useEffect(() => {
    if (!open || phase !== "open") return;
    if (searchable) {
      searchRef.current?.focus({ preventScroll: true });
    }
    const targetIdx = visibleOptions.findIndex((o) => o.value === value);
    if (targetIdx >= 0) {
      optionRefs.current[targetIdx]?.scrollIntoView({ block: "nearest" });
    }
  }, [open, phase, searchable, visibleOptions, value]);

  // Keyboard navigation while open
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSelect(true);
        return;
      }
      if (e.key === "Tab") {
        closeSelect(false);
        return;
      }
      if (visibleOptions.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightedIdx((prev) => {
          const next = (prev + 1) % visibleOptions.length;
          optionRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightedIdx((prev) => {
          const next =
            (prev - 1 + visibleOptions.length) % visibleOptions.length;
          optionRefs.current[next]?.scrollIntoView({ block: "nearest" });
          return next;
        });
        return;
      }
      if (e.key === "Home" && !searchable) {
        e.preventDefault();
        setHighlightedIdx(0);
        optionRefs.current[0]?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (e.key === "End" && !searchable) {
        e.preventDefault();
        const last = visibleOptions.length - 1;
        setHighlightedIdx(last);
        optionRefs.current[last]?.scrollIntoView({ block: "nearest" });
        return;
      }
      if (e.key === "Enter" || (e.key === " " && !searchable)) {
        e.preventDefault();
        const opt = visibleOptions[highlightedIdx];
        if (opt && !opt.disabled) {
          onChange(opt.value);
          closeSelect(true);
        }
        return;
      }

      // Single-char typeahead when non-searchable
      if (
        !searchable &&
        e.key.length === 1 &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey
      ) {
        const needle = e.key.toLowerCase();
        for (let step = 1; step <= visibleOptions.length; step++) {
          const idx = (highlightedIdx + step) % visibleOptions.length;
          const opt = visibleOptions[idx];
          if (!opt.disabled && opt.label.toLowerCase().startsWith(needle)) {
            setHighlightedIdx(idx);
            optionRefs.current[idx]?.scrollIntoView({ block: "nearest" });
            break;
          }
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, visibleOptions, highlightedIdx, searchable, onChange, closeSelect]);

  const triggerClassName =
    variant === "bubble"
      ? `inline-flex h-7 cursor-pointer items-center justify-between gap-1.5 rounded-md border border-white/10 bg-white/[0.07] px-2 text-[11.5px] font-medium text-neutral-100 outline-none transition-colors duration-150 hover:bg-white/[0.12] focus-visible:border-indigo-400 ${className}`
      : variant === "field"
        ? `ed-prop-input inline-flex h-7.5 cursor-pointer items-center justify-between gap-2 px-2 text-[12px] font-medium ${className}`
        : `bp-btn-secondary bp-btn-xs justify-between gap-2 px-2.5 ${className}`;

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onMouseDown={(e) => {
          if (preserveEditorSelection) {
            e.preventDefault();
          }
        }}
        onClick={() => (open ? closeSelect(false) : openSelect())}
        onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            openSelect();
          }
        }}
        className={triggerClassName}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {selectedOption?.icon && (
            <span
              className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center"
              aria-hidden="true"
            >
              {selectedOption.icon}
            </span>
          )}
          <span className="truncate">
            {selectedOption?.label ?? placeholder}
          </span>
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 opacity-65 transition-transform duration-200 ease-[var(--dropdown-ease)] ${
            open ? "rotate-180" : ""
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      {rendered &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panelRef}
            data-origin={coords.origin}
            data-tone={tone}
            onMouseDown={(e) => {
              if (preserveEditorSelection) {
                e.preventDefault();
              }
            }}
            style={{
              position: "fixed",
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              minWidth: `${minWidth}px`,
              width: coords.width ? `${coords.width}px` : undefined,
              zIndex: 90,
            }}
            className={`bp-dropdown p-[5px] ${
              phase === "open"
                ? "is-open"
                : phase === "closing"
                  ? "is-closing"
                  : ""
            }`}
          >
            {searchable && (
              <div className="relative mb-1.5 flex items-center">
                <Search
                  className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--color-text-muted)]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setHighlightedIdx(0);
                  }}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="h-7.5 w-full rounded-[7px] border border-[var(--ed-border)] bg-[var(--ed-input-bg)] pr-6 pl-7.5 text-[16px] text-[var(--color-text-heading)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-[var(--ed-selection)] sm:text-[12px]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setHighlightedIdx(0);
                      searchRef.current?.focus();
                    }}
                    aria-label="Clear filter"
                    className="absolute right-1.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[var(--color-text-muted)] hover:bg-[var(--color-hover-ghost)] hover:text-[var(--color-text-heading)]"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}

            <div
              id={listboxId}
              role="listbox"
              aria-label={ariaLabel}
              className="bp-scroll max-h-[256px] space-y-0.5 overflow-y-auto"
            >
              {visibleOptions.length === 0 ? (
                <p className="px-2.5 py-4 text-center text-[12px] text-[var(--color-text-muted)]">
                  No matches found.
                </p>
              ) : (
                visibleOptions.map((opt, idx) => {
                  const selected = opt.value === value;
                  const highlighted = idx === highlightedIdx;
                  return (
                    <button
                      key={opt.value}
                      ref={(el) => {
                        optionRefs.current[idx] = el;
                      }}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      disabled={opt.disabled}
                      data-selected={selected ? "true" : undefined}
                      data-highlighted={
                        highlighted && !selected ? "true" : undefined
                      }
                      onMouseDown={(e) => {
                        if (preserveEditorSelection) {
                          e.preventDefault();
                        }
                      }}
                      onPointerMove={() => !opt.disabled && setHighlightedIdx(idx)}
                      onClick={() => {
                        if (opt.disabled) return;
                        onChange(opt.value);
                        closeSelect(true);
                      }}
                      className="bp-dropdown-item"
                    >
                      {opt.icon && (
                        <span
                          className="inline-flex h-4 w-4 shrink-0 items-center justify-center"
                          aria-hidden="true"
                        >
                          {opt.icon}
                        </span>
                      )}
                      <span className="min-w-0 flex-1 truncate">
                        <span className="block truncate">{opt.label}</span>
                        {opt.description && (
                          <span className="block truncate text-[11px] font-normal text-[var(--color-text-muted)]">
                            {opt.description}
                          </span>
                        )}
                      </span>
                      <Check
                        className={`h-3.5 w-3.5 shrink-0 transition-opacity duration-150 ${
                          selected ? "opacity-100" : "opacity-0"
                        }`}
                        strokeWidth={2.25}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
