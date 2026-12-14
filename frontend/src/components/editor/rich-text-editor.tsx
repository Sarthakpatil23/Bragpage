"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Editor, EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Color, FontSize, TextStyle } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Highlighter,
  Italic,
  Link2,
  List,
  ListOrdered,
  Palette,
  Pilcrow,
  Quote,
  RemoveFormatting,
  Strikethrough,
  Underline as UnderlineIcon,
  Unlink,
} from "lucide-react";
import { DropdownSelect } from "@/components/ui/dropdown";

const TEXT_COLORS = [
  { label: "Default", value: "" },
  { label: "Bright", value: "#f5f5f5" },
  { label: "Ink", value: "#0a0a0a" },
  { label: "Muted", value: "#8a8a8a" },
  { label: "Indigo", value: "#818cf8" },
  { label: "Coral", value: "#ff6b42" },
  { label: "Emerald", value: "#34d399" },
  { label: "Amber", value: "#fbbf24" },
  { label: "Sky", value: "#38bdf8" },
  { label: "Rose", value: "#fb7185" },
];

const HIGHLIGHT_COLORS = [
  { label: "None", value: "" },
  { label: "Indigo", value: "rgba(99, 102, 241, 0.28)" },
  { label: "Amber", value: "rgba(245, 158, 11, 0.28)" },
  { label: "Emerald", value: "rgba(16, 185, 129, 0.26)" },
  { label: "Coral", value: "rgba(255, 77, 26, 0.26)" },
  { label: "Rose", value: "rgba(244, 63, 94, 0.26)" },
];

interface AboutRichTextEditorProps {
  html: string;
  onChange: (nextHtml: string) => void;
  onEditorReady?: (editor: Editor | null) => void;
  onFocusSection?: () => void;
  className?: string;
  style?: React.CSSProperties;
}

interface BubbleCoords {
  top: number;
  left: number;
  placement: "above" | "below";
}

function BubbleButton({
  active,
  title,
  onClick,
  children,
}: {
  active?: boolean;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`inline-flex h-7 min-w-[28px] shrink-0 cursor-pointer items-center justify-center rounded-md px-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-400 ${
        active
          ? "bg-indigo-600 text-white"
          : "text-neutral-200 hover:bg-white/12 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function SelectionBubbleMenu({
  editor,
  coords,
  openMenu,
  setOpenMenu,
  onClose,
}: {
  editor: Editor;
  coords: BubbleCoords;
  openMenu: "color" | "highlight" | "link" | null;
  setOpenMenu: React.Dispatch<
    React.SetStateAction<"color" | "highlight" | "link" | null>
  >;
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [linkUrl, setLinkUrl] = useState("");
  const [clampedLeft, setClampedLeft] = useState(coords.left);

  const state = useEditorState({
    editor,
    selector: ({ editor: ed }) => {
      const attrs = ed.getAttributes("textStyle");
      const blockType = ed.isActive("heading", { level: 2 })
        ? "h2"
        : ed.isActive("heading", { level: 3 })
          ? "h3"
          : ed.isActive("blockquote")
            ? "blockquote"
            : "paragraph";
      return {
        blockType,
        bold: ed.isActive("bold"),
        italic: ed.isActive("italic"),
        underline: ed.isActive("underline"),
        strike: ed.isActive("strike"),
        code: ed.isActive("code"),
        color: typeof attrs.color === "string" ? attrs.color : "",
        highlight: ed.isActive("highlight"),
        bulletList: ed.isActive("bulletList"),
        orderedList: ed.isActive("orderedList"),
        link: ed.isActive("link"),
        linkHref: (ed.getAttributes("link").href as string | undefined) ?? "",
      };
    },
  });

  // Keep bubble menu safely inside viewport horizontally (even on 390px mobile artboard)
  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    const width = el.offsetWidth;
    const margin = 12;
    const half = width / 2;
    const minCenter = margin + half;
    const maxCenter = Math.max(minCenter, window.innerWidth - margin - half);
    setClampedLeft(Math.min(maxCenter, Math.max(minCenter, coords.left)));
  }, [coords.left, openMenu]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (openMenu) {
          setOpenMenu(null);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu, setOpenMenu, onClose]);

  const handleBlockChange = (next: string) => {
    const chain = editor.chain().focus();
    if (next === "h2") chain.setHeading({ level: 2 }).run();
    else if (next === "h3") chain.setHeading({ level: 3 }).run();
    else if (next === "blockquote") chain.toggleBlockquote().run();
    else chain.setParagraph().run();
  };

  const openLinkPopover = () => {
    if (openMenu === "link") {
      setOpenMenu(null);
      return;
    }
    setLinkUrl(state.linkHref || "https://");
    setOpenMenu("link");
  };

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = linkUrl.trim();
    if (!cleaned || cleaned === "https://") {
      editor.chain().focus().unsetLink().run();
      setOpenMenu(null);
      return;
    }
    const safeUrl =
      cleaned.startsWith("http://") ||
      cleaned.startsWith("https://") ||
      cleaned.startsWith("mailto:") ||
      cleaned.startsWith("#")
        ? cleaned
        : `https://${cleaned}`;
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: safeUrl })
      .run();
    setOpenMenu(null);
  };

  const menuNode = (
    <div
      ref={menuRef}
      role="toolbar"
      aria-label="Text formatting"
      onMouseDown={(e) => {
        if ((e.target as HTMLElement).tagName !== "INPUT" && (e.target as HTMLElement).tagName !== "SELECT") {
          e.preventDefault();
        }
      }}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: "fixed",
        top: `${coords.top}px`,
        left: `${clampedLeft}px`,
        transform:
          coords.placement === "above"
            ? "translate(-50%, calc(-100% - 10px))"
            : "translate(-50%, 10px)",
      }}
      className="z-50 flex max-w-[calc(100vw-24px)] flex-wrap items-center gap-0.5 rounded-[11px] border border-[var(--ed-bubble-border)] bg-[var(--ed-bubble-bg)] px-1.5 py-1 text-neutral-100 shadow-[0_14px_36px_-8px_rgba(0,0,0,0.48)] backdrop-blur-md"
    >
      {/* Block Type */}
      <DropdownSelect
        id="bubble-block-type"
        ariaLabel="Text style"
        variant="bubble"
        preserveEditorSelection
        align="start"
        matchTriggerWidth={false}
        minWidth={146}
        value={state.blockType}
        onChange={handleBlockChange}
        options={[
          {
            value: "paragraph",
            label: "Text",
            icon: <Pilcrow className="h-3.5 w-3.5" strokeWidth={1.75} />,
          },
          {
            value: "h2",
            label: "Heading 2",
            icon: <Heading2 className="h-3.5 w-3.5" strokeWidth={1.75} />,
          },
          {
            value: "h3",
            label: "Heading 3",
            icon: <Heading3 className="h-3.5 w-3.5" strokeWidth={1.75} />,
          },
          {
            value: "blockquote",
            label: "Quote",
            icon: <Quote className="h-3.5 w-3.5" strokeWidth={1.75} />,
          },
        ]}
      />

      <span
        role="separator"
        aria-orientation="vertical"
        className="mx-1 h-4 w-px border-l border-white/15"
      />

      {/* Inline Marks */}
      <div role="group" aria-label="Text marks" className="flex items-center gap-0.5">
        <BubbleButton
          title="Bold (Ctrl+B)"
          active={state.bold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-3.5 w-3.5" aria-hidden="true" />
        </BubbleButton>
        <BubbleButton
          title="Italic (Ctrl+I)"
          active={state.italic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-3.5 w-3.5" aria-hidden="true" />
        </BubbleButton>
        <BubbleButton
          title="Underline (Ctrl+U)"
          active={state.underline}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="h-3.5 w-3.5" aria-hidden="true" />
        </BubbleButton>
        <BubbleButton
          title="Strikethrough"
          active={state.strike}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough className="h-3.5 w-3.5" aria-hidden="true" />
        </BubbleButton>
        <BubbleButton
          title="Inline code"
          active={state.code}
          onClick={() => editor.chain().focus().toggleCode().run()}
        >
          <Code className="h-3.5 w-3.5" aria-hidden="true" />
        </BubbleButton>
      </div>

      <span
        role="separator"
        aria-orientation="vertical"
        className="mx-1 h-4 w-px border-l border-white/15"
      />

      {/* Color, Highlight, Link */}
      <div role="group" aria-label="Color and links" className="flex items-center gap-0.5">
        <div className="relative">
          <BubbleButton
            title="Text color"
            active={openMenu === "color" || Boolean(state.color)}
            onClick={() =>
              setOpenMenu((prev) => (prev === "color" ? null : "color"))
            }
          >
            <span className="flex flex-col items-center">
              <Palette className="h-3.5 w-3.5" aria-hidden="true" />
              <span
                style={{ backgroundColor: state.color || "#818cf8" }}
                className="mt-0.5 h-[2px] w-3 rounded-full"
              />
            </span>
          </BubbleButton>

          {openMenu === "color" && (
            <div className="absolute top-full left-1/2 z-50 mt-2 w-44 -translate-x-1/2 rounded-xl border border-white/14 bg-[#1c1c22] p-2.5 shadow-2xl">
              <p className="mb-2 text-[11px] font-semibold text-neutral-400">
                Text color
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    title={c.label}
                    aria-label={`Text color ${c.label}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      if (!c.value) {
                        editor.chain().focus().unsetColor().run();
                      } else {
                        editor.chain().focus().setColor(c.value).run();
                      }
                      setOpenMenu(null);
                    }}
                    style={{ backgroundColor: c.value || "transparent" }}
                    className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/20 text-[10px] text-neutral-300 transition-transform hover:scale-110 ${
                      state.color === c.value ? "ring-2 ring-indigo-500" : ""
                    }`}
                  >
                    {!c.value ? "×" : null}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <BubbleButton
            title="Highlight"
            active={openMenu === "highlight" || state.highlight}
            onClick={() =>
              setOpenMenu((prev) => (prev === "highlight" ? null : "highlight"))
            }
          >
            <Highlighter className="h-3.5 w-3.5" aria-hidden="true" />
          </BubbleButton>

          {openMenu === "highlight" && (
            <div className="absolute top-full left-1/2 z-50 mt-2 w-44 -translate-x-1/2 rounded-xl border border-white/14 bg-[#1c1c22] p-2.5 shadow-2xl">
              <p className="mb-2 text-[11px] font-semibold text-neutral-400">
                Highlight
              </p>
              <div className="flex flex-wrap gap-1.5">
                {HIGHLIGHT_COLORS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    title={c.label}
                    aria-label={`Highlight ${c.label}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      if (!c.value) {
                        editor.chain().focus().unsetHighlight().run();
                      } else {
                        editor
                          .chain()
                          .focus()
                          .setHighlight({ color: c.value })
                          .run();
                      }
                      setOpenMenu(null);
                    }}
                    style={{ backgroundColor: c.value || "transparent" }}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-white/20 text-[10px] text-neutral-300 transition-transform hover:scale-110"
                  >
                    {!c.value ? "×" : null}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <BubbleButton
            title="Insert or edit link"
            active={openMenu === "link" || state.link}
            onClick={openLinkPopover}
          >
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          </BubbleButton>

          {openMenu === "link" && (
            <form
              onSubmit={applyLink}
              className="absolute top-full right-0 z-50 mt-2 flex w-64 items-center gap-1.5 rounded-xl border border-white/14 bg-[#1c1c22] p-2 shadow-2xl"
            >
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                autoFocus
                className="h-7 min-w-0 flex-1 rounded-md border border-white/15 bg-[#121216] px-2 text-[12px] text-white outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="h-7 shrink-0 cursor-pointer rounded-md bg-indigo-600 px-2.5 text-[11.5px] font-semibold text-white hover:bg-indigo-500"
              >
                Apply
              </button>
              {state.link && (
                <button
                  type="button"
                  title="Remove link"
                  aria-label="Remove link"
                  onClick={() => {
                    editor.chain().focus().unsetLink().run();
                    setOpenMenu(null);
                  }}
                  className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-neutral-400 hover:bg-white/10 hover:text-red-400"
                >
                  <Unlink className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </form>
          )}
        </div>
      </div>

      <span
        role="separator"
        aria-orientation="vertical"
        className="mx-1 h-4 w-px border-l border-white/15"
      />

      {/* Lists & Clear */}
      <div role="group" aria-label="Lists and reset" className="flex items-center gap-0.5">
        <BubbleButton
          title="Bullet list"
          active={state.bulletList}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-3.5 w-3.5" aria-hidden="true" />
        </BubbleButton>
        <BubbleButton
          title="Numbered list"
          active={state.orderedList}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
        </BubbleButton>
        <BubbleButton
          title="Clear formatting"
          onClick={() =>
            editor.chain().focus().clearNodes().unsetAllMarks().run()
          }
        >
          <RemoveFormatting className="h-3.5 w-3.5" aria-hidden="true" />
        </BubbleButton>
      </div>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(menuNode, document.body);
}

export function AboutRichTextEditor({
  html,
  onChange,
  onEditorReady,
  onFocusSection,
  className,
  style,
}: AboutRichTextEditorProps) {
  const lastEmittedRef = useRef(html);
  const openMenuRef = useRef<"color" | "highlight" | "link" | null>(null);
  const [openMenu, setOpenMenu] = useState<"color" | "highlight" | "link" | null>(
    null
  );
  const [bubbleCoords, setBubbleCoords] = useState<BubbleCoords | null>(null);

  useEffect(() => {
    openMenuRef.current = openMenu;
  }, [openMenu]);

  const syncBubblePosition = useCallback((ed: Editor | null) => {
    if (!ed || ed.isDestroyed) {
      setBubbleCoords(null);
      return;
    }
    const { empty, from, to } = ed.state.selection;
    if (empty || (!ed.isFocused && !openMenuRef.current)) {
      if (!openMenuRef.current) {
        setBubbleCoords(null);
      }
      return;
    }

    try {
      const start = ed.view.coordsAtPos(from);
      const end = ed.view.coordsAtPos(to);
      const left = (start.left + end.right) / 2;
      const topEdge = Math.min(start.top, end.top);
      const bottomEdge = Math.max(start.bottom, end.bottom);
      const placement: "above" | "below" = topEdge < 108 ? "below" : "above";
      setBubbleCoords({
        top: placement === "above" ? topEdge : bottomEdge,
        left,
        placement,
      });
    } catch {
      setBubbleCoords(null);
    }
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: {
            rel: "noopener noreferrer",
            target: "_blank",
          },
        },
        underline: {},
      }),
      TextStyle,
      Color,
      FontSize,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({
        placeholder:
          "Write about yourself — highlight any text to format with Bold, Italic, Links, or Highlights…",
      }),
    ],
    content: html,
    editorProps: {
      attributes: {
        class: "vp-richtext min-h-[96px] focus:outline-none",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const next = ed.getHTML();
      lastEmittedRef.current = next;
      onChange(next);
    },
    onFocus: ({ editor: ed }) => {
      onFocusSection?.();
      syncBubblePosition(ed);
    },
    onSelectionUpdate: ({ editor: ed }) => {
      syncBubblePosition(ed);
    },
    onBlur: () => {
      if (!openMenuRef.current) {
        setBubbleCoords(null);
      }
    },
  });

  useEffect(() => {
    onEditorReady?.(editor);
    return () => {
      onEditorReady?.(null);
    };
  }, [editor, onEditorReady]);

  // Keep content synced if portfolio document hydrates or undo/redo runs
  useEffect(() => {
    if (!editor || html === lastEmittedRef.current) return;
    lastEmittedRef.current = html;
    editor.commands.setContent(html, { emitUpdate: false });
  }, [editor, html]);

  // Reposition bubble menu on scroll or window resize
  useEffect(() => {
    if (!editor || !bubbleCoords) return;
    const handleReposition = () => syncBubblePosition(editor);
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
  }, [editor, bubbleCoords, syncBubblePosition]);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onFocusSection?.();
      }}
      style={style}
      className={`${className ?? ""} cursor-text rounded-lg p-1.5 -m-1.5 transition-shadow duration-150 hover:ring-1 hover:ring-[var(--ed-selection)]/40 focus-within:ring-2 focus-within:ring-[var(--ed-selection)]`}
    >
      <EditorContent editor={editor} />
      {editor && bubbleCoords && (
        <SelectionBubbleMenu
          editor={editor}
          coords={bubbleCoords}
          openMenu={openMenu}
          setOpenMenu={setOpenMenu}
          onClose={() => {
            setOpenMenu(null);
            setBubbleCoords(null);
          }}
        />
      )}
    </div>
  );
}
