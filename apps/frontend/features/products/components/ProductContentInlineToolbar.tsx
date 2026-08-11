"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  BoldIcon,
  CheckIcon,
  CodeIcon,
  ItalicIcon,
  LinkIcon,
  PaletteIcon,
  RotateCcwIcon,
  StrikethroughIcon,
  TypeIcon,
} from "lucide-react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { TOGGLE_LINK_COMMAND } from "@lexical/link";
import {
  $getSelectionStyleValueForProperty,
  $patchStyleText,
} from "@lexical/selection";
import {
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_LOW,
  FORMAT_TEXT_COMMAND,
  SELECTION_CHANGE_COMMAND,
  mergeRegister,
  type TextFormatType,
} from "lexical";

import { cn } from "@/lib/utils";

import { applyProductContentBlockType } from "../product-content-editor-actions";
import {
  getProductContentTextColorByValue,
  productContentTextColors,
  type ProductContentTextColorKey,
} from "../product-content-text-colors";
import { ProductContentBlockTypeMenu } from "./ProductContentBlockTypeMenu";

type ToolbarState = {
  bold: boolean;
  code: boolean;
  color: ProductContentTextColorKey | null;
  italic: boolean;
  left: number;
  link: boolean;
  strikethrough: boolean;
  top: number;
  visible: boolean;
};

const HIDDEN_TOOLBAR_STATE: ToolbarState = {
  bold: false,
  code: false,
  color: null,
  italic: false,
  left: 0,
  link: false,
  strikethrough: false,
  top: 0,
  visible: false,
};

export function ProductContentInlineToolbar() {
  const [editor] = useLexicalComposerContext();
  const [toolbar, setToolbar] = useState<ToolbarState>(HIDDEN_TOOLBAR_STATE);
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [linkEditorOpen, setLinkEditorOpen] = useState(false);
  const [linkValue, setLinkValue] = useState("");

  const updateToolbar = useCallback(() => {
    editor.getEditorState().read(() => {
      const selection = $getSelection();
      const nativeSelection = window.getSelection();
      const rootElement = editor.getRootElement();

      if (
        !$isRangeSelection(selection) ||
        selection.isCollapsed() ||
        nativeSelection === null ||
        nativeSelection.rangeCount === 0 ||
        rootElement === null ||
        !rootElement.contains(nativeSelection.anchorNode)
      ) {
        setToolbar(HIDDEN_TOOLBAR_STATE);
        setBlockMenuOpen(false);
        setColorMenuOpen(false);
        setLinkEditorOpen(false);
        return;
      }

      const range = nativeSelection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        setToolbar(HIDDEN_TOOLBAR_STATE);
        return;
      }

      setToolbar({
        bold: selection.hasFormat("bold"),
        code: selection.hasFormat("code"),
        color:
          getProductContentTextColorByValue(
            $getSelectionStyleValueForProperty(selection, "color", ""),
          )?.key ?? null,
        italic: selection.hasFormat("italic"),
        left: rect.left + rect.width / 2,
        link: selection.getNodes().some((node) => node.getParent()?.getType() === "link"),
        strikethrough: selection.hasFormat("strikethrough"),
        top: rect.top - 10,
        visible: true,
      });
    });
  }, [editor]);

  useEffect(() => {
    const unregister = mergeRegister(
      editor.registerUpdateListener(() => updateToolbar()),
      editor.registerCommand(
        SELECTION_CHANGE_COMMAND,
        () => {
          updateToolbar();
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
    );

    window.addEventListener("resize", updateToolbar);
    window.addEventListener("scroll", updateToolbar, true);

    return () => {
      unregister();
      window.removeEventListener("resize", updateToolbar);
      window.removeEventListener("scroll", updateToolbar, true);
    };
  }, [editor, updateToolbar]);

  if (!toolbar.visible) {
    return null;
  }

  function toggleFormat(format: TextFormatType) {
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, format);
  }

  function applyLink() {
    const href = linkValue.trim();
    editor.dispatchCommand(TOGGLE_LINK_COMMAND, href.length > 0 ? href : null);
    setLinkEditorOpen(false);
    setLinkValue("");
  }

  function applyTextColor(colorKey: ProductContentTextColorKey | null) {
    editor.update(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) {
        return;
      }
      const color =
        colorKey === null
          ? null
          : productContentTextColors.find(
              (candidate) => candidate.key === colorKey,
            ) ?? null;
      $patchStyleText(selection, { color: color?.value ?? null });
    });
    setColorMenuOpen(false);
  }

  return createPortal(
    <div
      className="fixed z-50 flex -translate-x-1/2 -translate-y-full items-center gap-0.5 rounded-lg border border-white/[0.1] bg-[#222222] p-1 shadow-2xl shadow-black/60"
      style={{ left: toolbar.left, top: toolbar.top }}
      onMouseDown={(event) => event.preventDefault()}
    >
      <div className="relative">
        <ToolbarButton
          active={blockMenuOpen}
          label="Change block type"
          onClick={() => {
            setBlockMenuOpen((open) => !open);
            setColorMenuOpen(false);
            setLinkEditorOpen(false);
          }}
        >
          <TypeIcon className="size-4" />
        </ToolbarButton>
        {blockMenuOpen ? (
          <div className="absolute top-full left-0 mt-2">
            <ProductContentBlockTypeMenu
              onSelect={(type) => {
                editor.update(() => applyProductContentBlockType(type));
                setBlockMenuOpen(false);
              }}
            />
          </div>
        ) : null}
      </div>

      <span className="mx-1 h-5 w-px bg-white/[0.1]" aria-hidden="true" />
      <ToolbarButton
        active={toolbar.bold}
        label="Bold"
        onClick={() => toggleFormat("bold")}
      >
        <BoldIcon className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        active={toolbar.italic}
        label="Italic"
        onClick={() => toggleFormat("italic")}
      >
        <ItalicIcon className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        active={toolbar.strikethrough}
        label="Strikethrough"
        onClick={() => toggleFormat("strikethrough")}
      >
        <StrikethroughIcon className="size-4" />
      </ToolbarButton>
      <ToolbarButton
        active={toolbar.code}
        label="Inline code"
        onClick={() => toggleFormat("code")}
      >
        <CodeIcon className="size-4" />
      </ToolbarButton>

      <div className="relative">
        <ToolbarButton
          active={toolbar.color !== null || colorMenuOpen}
          label="文字色"
          onClick={() => {
            setColorMenuOpen((open) => !open);
            setBlockMenuOpen(false);
            setLinkEditorOpen(false);
          }}
        >
          <span className="relative grid place-items-center">
            <PaletteIcon className="size-4" />
            <span
              className="absolute -bottom-1 h-0.5 w-4 rounded-full bg-[#E7E7E7]"
              style={{
                backgroundColor:
                  productContentTextColors.find(
                    (color) => color.key === toolbar.color,
                  )?.value ?? "#E7E7E7",
              }}
            />
          </span>
        </ToolbarButton>
        {colorMenuOpen ? (
          <div className="absolute top-full right-0 mt-2 w-60 rounded-xl border border-white/[0.1] bg-[#222222] p-3 shadow-2xl shadow-black/60">
            <p className="px-1 text-[11px] font-semibold tracking-[0.12em] text-[#777777] uppercase">
              文字色
            </p>
            <button
              type="button"
              className={cn(
                "mt-2 flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left text-xs text-[#D5D5D5] transition hover:bg-white/[0.07] hover:text-white",
                toolbar.color === null && "bg-white/[0.06] text-white",
              )}
              onClick={() => applyTextColor(null)}
            >
              <span className="grid size-5 place-items-center rounded-full border border-white/[0.14] bg-[#303030]">
                <RotateCcwIcon className="size-3" aria-hidden="true" />
              </span>
              標準の文字色
              {toolbar.color === null ? (
                <CheckIcon className="ml-auto size-3.5" aria-hidden="true" />
              ) : null}
            </button>
            <div className="mt-2 grid grid-cols-6 gap-1.5">
              {productContentTextColors.map((color) => (
                <button
                  key={color.key}
                  type="button"
                  aria-label={`${color.label}の文字色`}
                  title={color.label}
                  className={cn(
                    "grid size-8 place-items-center rounded-lg transition hover:bg-white/[0.08]",
                    toolbar.color === color.key && "bg-white/[0.08]",
                  )}
                  onClick={() => applyTextColor(color.key)}
                >
                  <span
                    className="grid size-5 place-items-center rounded-full border border-white/15 shadow-sm shadow-black/30"
                    style={{ backgroundColor: color.value }}
                  >
                    {toolbar.color === color.key ? (
                      <CheckIcon
                        className="size-3 text-[#151515]"
                        aria-hidden="true"
                      />
                    ) : null}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="relative">
        <ToolbarButton
          active={toolbar.link || linkEditorOpen}
          label="Link"
          onClick={() => {
            if (toolbar.link) {
              editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
              return;
            }
            setLinkEditorOpen((open) => !open);
            setBlockMenuOpen(false);
            setColorMenuOpen(false);
          }}
        >
          <LinkIcon className="size-4" />
        </ToolbarButton>
        {linkEditorOpen ? (
          <form
            className="absolute top-full right-0 mt-2 flex w-72 gap-2 rounded-lg border border-white/[0.1] bg-[#222222] p-2 shadow-2xl shadow-black/60"
            onSubmit={(event) => {
              event.preventDefault();
              applyLink();
            }}
          >
            <label className="min-w-0 flex-1">
              <span className="sr-only">Link URL</span>
              <input
                autoFocus
                type="url"
                value={linkValue}
                placeholder="https://..."
                className="h-8 w-full rounded-md border border-white/[0.1] bg-[#111111] px-2.5 text-xs text-white outline-none placeholder:text-[#666666] focus:border-[#39D98A]/60"
                onMouseDown={(event) => event.stopPropagation()}
                onChange={(event) => setLinkValue(event.currentTarget.value)}
              />
            </label>
            <button
              type="submit"
              className="h-8 rounded-md bg-white px-3 text-xs font-semibold text-[#111111]"
            >
              Apply
            </button>
          </form>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}

function ToolbarButton({
  active,
  children,
  label,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={cn(
        "grid size-8 place-items-center rounded-md transition",
        active
          ? "bg-white text-[#151515]"
          : "text-[#C7C7C7] hover:bg-white/[0.08] hover:text-white",
      )}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
