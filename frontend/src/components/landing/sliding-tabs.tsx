"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/cn";

export interface SlidingTabOption<T extends string> {
  value: T;
  label: string;
}

interface SlidingTabsProps<T extends string> {
  options: readonly SlidingTabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}

export function SlidingTabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: SlidingTabsProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLSpanElement | null>(null);
  const tabRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const mountedRef = useRef(false);

  const movePill = useCallback((targetValue: T, animate: boolean) => {
    const pill = pillRef.current;
    const activeTab = tabRefs.current.get(targetValue);
    if (!pill || !activeTab) return;

    if (!animate) {
      const prevTransition = pill.style.transition;
      pill.style.transition = "none";
      pill.style.transform = `translateX(${activeTab.offsetLeft}px)`;
      pill.style.width = `${activeTab.offsetWidth}px`;
      void pill.offsetWidth;
      pill.style.transition = prevTransition;
    } else {
      pill.style.transform = `translateX(${activeTab.offsetLeft}px)`;
      pill.style.width = `${activeTab.offsetWidth}px`;
    }
  }, []);

  useLayoutEffect(() => {
    movePill(value, mountedRef.current);
    mountedRef.current = true;
  }, [value, movePill]);

  useEffect(() => {
    const sync = () => movePill(value, false);
    window.addEventListener("resize", sync);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(sync)
        : null;
    if (observer && containerRef.current) {
      observer.observe(containerRef.current);
    }

    let cancelled = false;
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => {
        if (!cancelled) sync();
      });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("resize", sync);
      observer?.disconnect();
    };
  }, [value, movePill]);

  return (
    <div
      ref={containerRef}
      className={cn("t-tabs", className)}
      role="tablist"
      aria-label={ariaLabel}
    >
      <span ref={pillRef} className="t-tabs-pill" aria-hidden="true" />
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            ref={(el) => {
              if (el) {
                tabRefs.current.set(option.value, el);
              } else {
                tabRefs.current.delete(option.value);
              }
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(option.value)}
            className="t-tab whitespace-nowrap"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
