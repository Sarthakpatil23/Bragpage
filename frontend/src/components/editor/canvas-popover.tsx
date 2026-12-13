"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface PopoverPosition {
  top: number;
  left: number;
  placement: "below" | "above";
  originX: number;
}

export function CanvasPopover({
  anchorEl,
  ariaLabel,
  width = 308,
  onClose,
  children,
}: {
  anchorEl: HTMLElement | null;
  ariaLabel: string;
  width?: number;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const popoverRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<PopoverPosition | null>(null);

  const restoreFocusAndClose = useCallback(() => {
    const prevAnchor = anchorEl;
    onClose();
    if (prevAnchor && prevAnchor.isConnected) {
      requestAnimationFrame(() => {
        prevAnchor.focus({ preventScroll: true });
      });
    }
  }, [anchorEl, onClose]);

  const computePosition = useCallback(() => {
    if (!anchorEl || !anchorEl.isConnected) return;
    const rect = anchorEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 12;
    const gap = 8;

    const effectiveWidth = Math.min(width, vw - margin * 2);
    const measuredHeight = popoverRef.current?.offsetHeight ?? 240;

    // Horizontal clamp centered over trigger
    const anchorCenterX = rect.left + rect.width / 2;
    let left = anchorCenterX - effectiveWidth / 2;
    left = Math.max(margin, Math.min(left, vw - effectiveWidth - margin));

    // Flip vertically if below overflows viewport
    const spaceBelow = vh - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    let placement: "below" | "above" = "below";
    let top = rect.bottom + gap;

    if (spaceBelow < measuredHeight + gap && spaceAbove > spaceBelow) {
      placement = "above";
      top = Math.max(margin, rect.top - measuredHeight - gap);
    } else {
      top = Math.min(top, vh - Math.min(measuredHeight, vh - margin * 2) - margin);
    }

    const originX = Math.max(16, Math.min(effectiveWidth - 16, anchorCenterX - left));

    setPos({ top, left, placement, originX });
  }, [anchorEl, width]);

  useLayoutEffect(() => {
    if (!anchorEl) return;
    computePosition();
    const raf = requestAnimationFrame(computePosition);
    return () => cancelAnimationFrame(raf);
  }, [anchorEl, computePosition]);

  // Reposition on scroll / resize
  useEffect(() => {
    if (!anchorEl) return;
    const handleReposition = () => computePosition();
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [anchorEl, computePosition]);

  // Focus first focusable input on mount
  useEffect(() => {
    if (!anchorEl) return;
    const raf = requestAnimationFrame(() => {
      const container = popoverRef.current;
      if (!container) return;
      const firstInput = container.querySelector<HTMLElement>(
        "input:not([type='hidden']):not([type='file']), select, textarea, button"
      );
      firstInput?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(raf);
  }, [anchorEl]);

  // Click-outside and Escape dismissal
  useEffect(() => {
    if (!anchorEl) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target)) return;
      if (anchorEl.contains(target)) return;
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        restoreFocusAndClose();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [anchorEl, onClose, restoreFocusAndClose]);

  if (!anchorEl || typeof document === "undefined") return null;

  const effectiveWidth =
    typeof window !== "undefined"
      ? Math.min(width, window.innerWidth - 24)
      : width;

  return createPortal(
    <div
      ref={popoverRef}
      role="dialog"
      aria-label={ariaLabel}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        top: pos ? `${pos.top}px` : "-9999px",
        left: pos ? `${pos.left}px` : "-9999px",
        width: `${effectiveWidth}px`,
        transformOrigin: pos
          ? `${pos.originX}px ${pos.placement === "below" ? "top" : "bottom"}`
          : "top center",
        visibility: pos ? "visible" : "hidden",
      }}
      className="ed-popover z-[80] max-h-[min(80vh,520px)] overflow-y-auto p-3.5"
    >
      {children}
    </div>,
    document.body
  );
}
