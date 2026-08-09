"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  BoldIcon,
  CodeIcon,
  ItalicIcon,
  LinkIcon,
  StrikethroughIcon,
  TypeIcon,
} from "lucide-react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { TOGGLE_LINK_COMMAND } from "@lexical/link";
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
import { ProductContentBlockTypeMenu } from "./ProductContentBlockTypeMenu";

type ToolbarState = {
  bold: boolean;
  code: boolean;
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
          active={toolbar.link || linkEditorOpen}
          label="Link"
          onClick={() => {
            if (toolbar.link) {
              editor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
              return;
            }
            setLinkEditorOpen((open) => !open);
            setBlockMenuOpen(false);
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
