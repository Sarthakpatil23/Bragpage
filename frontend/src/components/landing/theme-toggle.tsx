"use client";

import React, { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "color-scheme";

function getSystemScheme(): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getMetaElement(): HTMLMetaElement | null {
  return document.querySelector('meta[name="color-scheme"]');
}

function applyScheme(value: "light" | "dark" | "light dark") {
  const meta = getMetaElement();
  if (meta) {
    meta.setAttribute("content", value);
  }
}

export function ThemeToggle({
  className,
  title = "Toggle workspace color theme",
}: {
  className?: string;
  title?: string;
} = {}) {
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      if (event.newValue === "light" || event.newValue === "dark") {
        applyScheme(event.newValue);
      } else {
        applyScheme("light dark");
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleToggle = () => {
    const meta = getMetaElement();
    const currentAttr = meta?.getAttribute("content");
    const system = getSystemScheme();
    const currentlyRendered: "light" | "dark" =
      currentAttr === "light" || currentAttr === "dark" ? currentAttr : system;
    const target: "light" | "dark" =
      currentlyRendered === "dark" ? "light" : "dark";

    try {
      if (target === system) {
        localStorage.removeItem(STORAGE_KEY);
        applyScheme("light dark");
      } else {
        localStorage.setItem(STORAGE_KEY, target);
        applyScheme(target);
      }
    } catch {
      applyScheme(target);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={
        className
          ? className.includes("bp-btn-")
            ? className
            : `inline-flex cursor-pointer items-center justify-center transition-colors ${className}`
          : "bp-btn-secondary bp-btn-icon"
      }
      title={title}
    >
      <span className="bp-theme-icon-sun items-center justify-center">
        <Sun className="h-4 w-4 text-[var(--color-brand-accent)]" aria-hidden="true" />
        <span className="sr-only">Switch to light theme</span>
      </span>
      <span className="bp-theme-icon-moon items-center justify-center">
        <Moon className="h-4 w-4 text-[var(--color-text-primary)]" aria-hidden="true" />
        <span className="sr-only">Switch to dark theme</span>
      </span>
    </button>
  );
}
