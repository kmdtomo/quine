"use client";

import { useEffect, useRef, useState } from "react";
import {
  CopyIcon,
  GripVerticalIcon,
  PlusIcon,
  Trash2Icon,
  TypeIcon,
} from "lucide-react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { DraggableBlockPlugin_EXPERIMENTAL } from "@lexical/react/LexicalDraggableBlockPlugin";

import { cn } from "@/lib/utils";

import {
  duplicateProductContentBlock,
  insertProductContentBlockAfter,
  removeProductContentBlock,
  transformProductContentBlock,
} from "../product-content-editor-actions";
import { ProductContentBlockTypeMenu } from "./ProductContentBlockTypeMenu";

type ProductContentBlockControlsProps = {
  anchorElement: HTMLElement;
};

export function ProductContentBlockControls({
  anchorElement,
}: ProductContentBlockControlsProps) {
  const [editor] = useLexicalComposerContext();
  const menuRef = useRef<HTMLDivElement>(null);
  const targetLineRef = useRef<HTMLDivElement>(null);
  const [blockElement, setBlockElement] = useState<HTMLElement | null>(null);
  const [insertMenuOpen, setInsertMenuOpen] = useState(false);
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [transformMenuOpen, setTransformMenuOpen] = useState(false);

  useEffect(() => {
    function closeMenus(event: MouseEvent) {
      if (event.target instanceof Node && menuRef.current?.contains(event.target)) {
        return;
      }
      setInsertMenuOpen(false);
      setBlockMenuOpen(false);
      setTransformMenuOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") {
        return;
      }
      setInsertMenuOpen(false);
      setBlockMenuOpen(false);
      setTransformMenuOpen(false);
    }

    document.addEventListener("mousedown", closeMenus);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeMenus);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <DraggableBlockPlugin_EXPERIMENTAL
      anchorElem={anchorElement}
      menuRef={menuRef}
      targetLineRef={targetLineRef}
      isOnMenu={(element) => menuRef.current?.contains(element) ?? false}
      onElementChanged={(element) => {
        setBlockElement(element);
        setInsertMenuOpen(false);
        setBlockMenuOpen(false);
        setTransformMenuOpen(false);
      }}
      menuComponent={
        <div
          ref={menuRef}
          className="absolute top-0 left-0 z-30 flex items-center rounded-md border border-white/[0.08] bg-[#1D1D1D] p-0.5 text-[#909090] opacity-0 shadow-lg shadow-black/30 transition-opacity hover:opacity-100 focus-within:opacity-100"
        >
          <div className="relative">
            <button
              type="button"
              aria-label="Add block below"
              title="Add block below"
              className="grid size-7 place-items-center rounded text-[#A8A8A8] hover:bg-white/[0.08] hover:text-white"
              onClick={() => {
                setInsertMenuOpen((open) => !open);
                setBlockMenuOpen(false);
                setTransformMenuOpen(false);
              }}
            >
              <PlusIcon className="size-4" />
            </button>
            {insertMenuOpen && blockElement !== null ? (
              <div className="absolute top-full left-0 pt-1.5">
                <ProductContentBlockTypeMenu
                  onSelect={(type) => {
                    insertProductContentBlockAfter(editor, blockElement, type);
                    setInsertMenuOpen(false);
                  }}
                />
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="Drag block or open block menu"
              title="Drag block or open block menu"
              className="grid size-7 cursor-grab place-items-center rounded text-[#8D8D8D] hover:bg-white/[0.08] hover:text-white active:cursor-grabbing"
              onClick={() => {
                setBlockMenuOpen((open) => !open);
                setInsertMenuOpen(false);
                setTransformMenuOpen(false);
              }}
            >
              <GripVerticalIcon className="size-4" />
            </button>
            {blockMenuOpen && blockElement !== null ? (
              <div className="absolute top-full left-0 w-56 pt-1.5">
                <div className="rounded-xl border border-white/[0.1] bg-[#202020] p-1.5 shadow-2xl shadow-black/50">
                  <div className="relative">
                    <BlockActionButton
                      icon={TypeIcon}
                      label="Change block type"
                      onClick={() => setTransformMenuOpen((open) => !open)}
                    />
                    {transformMenuOpen ? (
                      <div className="absolute top-0 left-full pl-2">
                        <ProductContentBlockTypeMenu
                          onSelect={(type) => {
                            transformProductContentBlock(
                              editor,
                              blockElement,
                              type,
                            );
                            setBlockMenuOpen(false);
                            setTransformMenuOpen(false);
                          }}
                        />
                      </div>
                    ) : null}
                  </div>
                  <BlockActionButton
                    icon={CopyIcon}
                    label="Duplicate"
                    onClick={() => {
                      duplicateProductContentBlock(editor, blockElement);
                      setBlockMenuOpen(false);
                    }}
                  />
                  <BlockActionButton
                    danger
                    icon={Trash2Icon}
                    label="Delete"
                    onClick={() => {
                      removeProductContentBlock(editor, blockElement);
                      setBlockMenuOpen(false);
                    }}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      }
      targetLineComponent={
        <div
          ref={targetLineRef}
          className="pointer-events-none absolute top-0 left-10 z-20 hidden h-0.5 rounded-full bg-[#39D98A]"
        />
      }
    />
  );
}

function BlockActionButton({
  danger = false,
  icon: Icon,
  label,
  onClick,
}: {
  danger?: boolean;
  icon: typeof TypeIcon;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] transition",
        danger
          ? "text-red-300 hover:bg-red-400/10"
          : "text-[#D4D4D4] hover:bg-white/[0.06] hover:text-white",
      )}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      <Icon className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
