"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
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
  getProductContentBlockKey,
  insertProductContentBlockAfter,
  isProductContentImageBlock,
  removeProductContentBlock,
  transformProductContentBlock,
  type ProductContentBlockType,
} from "../product-content-editor-actions";
import {
  OPEN_PRODUCT_CONTENT_IMAGE_PICKER_COMMAND,
  REMOVE_PRODUCT_CONTENT_IMAGE_COMMAND,
} from "../product-content-image-command";
import {
  ProductContentBlockTypeMenu,
  productContentBlockOptions,
} from "./ProductContentBlockTypeMenu";

type ProductContentBlockControlsProps = {
  anchorElement: HTMLElement;
};

export function ProductContentBlockControls({
  anchorElement,
}: ProductContentBlockControlsProps) {
  const [editor] = useLexicalComposerContext();
  const insertMenuRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const targetLineRef = useRef<HTMLDivElement>(null);
  const [blockElement, setBlockElement] = useState<HTMLElement | null>(null);
  const [blockIsImage, setBlockIsImage] = useState(false);
  const [insertMenuOpen, setInsertMenuOpen] = useState(false);
  const [insertMenuActiveIndex, setInsertMenuActiveIndex] = useState(0);
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [transformMenuOpen, setTransformMenuOpen] = useState(false);
  const menuOpen = insertMenuOpen || blockMenuOpen || transformMenuOpen;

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

  useEffect(() => {
    if (!insertMenuOpen) {
      return;
    }

    const animationFrame = requestAnimationFrame(() => {
      insertMenuRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(animationFrame);
  }, [insertMenuOpen]);

  function selectInsertBlock(type: ProductContentBlockType) {
    if (blockElement === null) {
      return;
    }

    if (type === "image") {
      const nodeKey = getProductContentBlockKey(editor, blockElement);
      if (nodeKey !== null) {
        editor.dispatchCommand(OPEN_PRODUCT_CONTENT_IMAGE_PICKER_COMMAND, {
          mode: "after",
          nodeKey,
        });
      }
      setInsertMenuOpen(false);
      return;
    }

    insertProductContentBlockAfter(editor, blockElement, type);
    setInsertMenuOpen(false);
    editor.focus();
  }

  function handleInsertMenuKeyDown(
    event: ReactKeyboardEvent<HTMLDivElement>,
  ) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setInsertMenuOpen(false);
      editor.focus();
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      event.stopPropagation();
      setInsertMenuActiveIndex(
        (index) => (index + 1) % productContentBlockOptions.length,
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      setInsertMenuActiveIndex(
        (index) =>
          (index - 1 + productContentBlockOptions.length) %
          productContentBlockOptions.length,
      );
      return;
    }

    if (event.key === "Enter") {
      const option = productContentBlockOptions[insertMenuActiveIndex];
      if (option === undefined) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      selectInsertBlock(option.type);
    }
  }

  return (
    <DraggableBlockPlugin_EXPERIMENTAL
      anchorElem={anchorElement}
      menuRef={menuRef}
      targetLineRef={targetLineRef}
      isOnMenu={(element) =>
        menuOpen || (menuRef.current?.contains(element) ?? false)
      }
      onElementChanged={(element) => {
        if (menuOpen) {
          return;
        }
        setBlockElement(element);
        setBlockIsImage(
          element === null
            ? false
            : isProductContentImageBlock(editor, element),
        );
      }}
      menuComponent={
        <div
          ref={menuRef}
          className={cn(
            "absolute top-0 left-0 z-30 -ml-[42px] flex items-center rounded-full border border-white/[0.08] bg-[#1D1D1D] p-0.5 text-[#909090] opacity-0 shadow-lg shadow-black/30 transition-opacity hover:opacity-100 focus-within:opacity-100 max-sm:-ml-[54px]",
            menuOpen && "flex! opacity-100!",
          )}
        >
          <div className="relative">
            <button
              type="button"
              aria-label="Add block below"
              title="Add block below"
              className={cn(
                "grid size-7 place-items-center rounded-l-full rounded-r-md text-[#A8A8A8] transition-colors hover:bg-white/[0.08] hover:text-white",
                insertMenuOpen && "bg-white/[0.08] text-white",
              )}
              onClick={() => {
                if (insertMenuOpen) {
                  setInsertMenuOpen(false);
                } else {
                  setInsertMenuActiveIndex(0);
                  setInsertMenuOpen(true);
                }
                setBlockMenuOpen(false);
                setTransformMenuOpen(false);
              }}
            >
              <PlusIcon className="size-4" />
            </button>
            {insertMenuOpen && blockElement !== null ? (
              <div
                ref={insertMenuRef}
                tabIndex={-1}
                className="absolute top-full left-0 pt-1.5 outline-none"
                onKeyDown={handleInsertMenuKeyDown}
              >
                <ProductContentBlockTypeMenu
                  activeIndex={insertMenuActiveIndex}
                  onActiveIndexChange={setInsertMenuActiveIndex}
                  onSelect={selectInsertBlock}
                />
              </div>
            ) : null}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-label="Drag block or open block menu"
              title="Drag block or open block menu"
              className={cn(
                "grid size-7 cursor-grab place-items-center rounded-l-md rounded-r-full text-[#8D8D8D] transition-colors hover:bg-white/[0.08] hover:text-white active:cursor-grabbing",
                blockMenuOpen && "bg-white/[0.08] text-white",
              )}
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
                  {!blockIsImage ? (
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
                              if (type === "image") {
                                const nodeKey = getProductContentBlockKey(
                                  editor,
                                  blockElement,
                                );
                                if (nodeKey !== null) {
                                  editor.dispatchCommand(
                                    OPEN_PRODUCT_CONTENT_IMAGE_PICKER_COMMAND,
                                    { mode: "replace", nodeKey },
                                  );
                                }
                                setBlockMenuOpen(false);
                                setTransformMenuOpen(false);
                                return;
                              }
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
                  ) : null}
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
                      if (blockIsImage) {
                        const nodeKey = getProductContentBlockKey(
                          editor,
                          blockElement,
                        );
                        if (nodeKey !== null) {
                          editor.dispatchCommand(
                            REMOVE_PRODUCT_CONTENT_IMAGE_COMMAND,
                            { nodeKey },
                          );
                        }
                      } else {
                        removeProductContentBlock(editor, blockElement);
                      }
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
