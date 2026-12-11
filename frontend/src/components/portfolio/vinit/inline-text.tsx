"use client";

import React, { useEffect, useRef } from "react";

interface InlineTextProps {
  value: string;
  editable?: boolean;
  onChange?: (next: string) => void;
  as?: "span" | "p" | "h3" | "div";
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  multiline?: boolean;
  maxLength?: number;
  transformOnBlur?: (value: string) => string;
}

export function InlineText({
  value,
  editable = false,
  onChange,
  as: Tag = "span",
  placeholder = "Type here…",
  className = "",
  style,
  multiline = false,
  maxLength,
  transformOnBlur,
}: InlineTextProps) {
  const ref = useRef<HTMLElement | null>(null);
  const isFocusedRef = useRef(false);
  const fallbackOnFocusRef = useRef(value);

  // Imperatively sync textContent ONLY when not focused so React never
  // reconciles children inside contentEditable and jumps the cursor caret.
  useEffect(() => {
    const el = ref.current;
    if (!el || !editable || isFocusedRef.current) return;
    if (el.textContent !== value) {
      el.textContent = value;
    }
  }, [value, editable]);

  if (!editable) {
    return (
      <Tag className={className} style={style}>
        {value}
      </Tag>
    );
  }

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        ref.current = node;
        if (node && !isFocusedRef.current && node.textContent !== value) {
          node.textContent = value;
        }
      }}
      contentEditable="plaintext-only"
      suppressContentEditableWarning
      role="textbox"
      aria-multiline={multiline || undefined}
      data-placeholder={placeholder}
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
      }}
      onFocus={(e: React.FocusEvent<HTMLElement>) => {
        isFocusedRef.current = true;
        fallbackOnFocusRef.current = e.currentTarget.textContent ?? value;
      }}
      onInput={(e: React.FormEvent<HTMLElement>) => {
        let text = e.currentTarget.textContent ?? "";
        if (maxLength && text.length > maxLength) {
          text = text.slice(0, maxLength);
          e.currentTarget.textContent = text;
          // Restore caret to end after clamping maxLength
          const selection = window.getSelection();
          if (selection) {
            const range = document.createRange();
            range.selectNodeContents(e.currentTarget);
            range.collapse(false);
            selection.removeAllRanges();
            selection.addRange(range);
          }
        }
        onChange?.(text);
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        isFocusedRef.current = false;
        let text = (e.currentTarget.textContent ?? "").trim();
        if (!text) {
          text = fallbackOnFocusRef.current || placeholder;
        }
        if (transformOnBlur) {
          text = transformOnBlur(text);
        }
        if (maxLength && text.length > maxLength) {
          text = text.slice(0, maxLength);
        }
        e.currentTarget.textContent = text;
        onChange?.(text);
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      style={style}
      className={`${className} bp-inline-editable ${
        Tag === "span" ? "inline-block min-w-[1ch]" : "min-h-[1.2em]"
      } cursor-text rounded-[4px] px-0.5 outline-none transition-shadow duration-150 hover:ring-1 hover:ring-[#6366f1]/45 focus:ring-2 focus:ring-[#5b51eb]`}
    />
  );
}
