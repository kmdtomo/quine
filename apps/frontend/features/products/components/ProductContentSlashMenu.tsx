"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $getSelection,
  $isRangeSelection,
  $isTextNode,
  COMMAND_PRIORITY_HIGH,
  KEY_ARROW_DOWN_COMMAND,
  KEY_ARROW_UP_COMMAND,
  KEY_ENTER_COMMAND,
  KEY_ESCAPE_COMMAND,
  mergeRegister,
} from "lexical";

import {
  applyProductContentBlockType,
  type ProductContentBlockType,
} from "../product-content-editor-actions";
import { OPEN_PRODUCT_CONTENT_IMAGE_PICKER_COMMAND } from "../product-content-image-command";
import {
  ProductContentBlockTypeMenu,
  productContentBlockOptions,
} from "./ProductContentBlockTypeMenu";

type SlashMenuState = {
  anchorOffset: number;
  left: number;
  maxHeight: number;
  placement: "above" | "below";
  query: string;
};

const SLASH_MENU_GAP = 8;
const SLASH_MENU_MAX_HEIGHT = 372;
const SLASH_MENU_MAX_WIDTH = 288;
const SLASH_MENU_VIEWPORT_PADDING = 12;

function createSlashMenuState(rect: DOMRect, query: string): SlashMenuState {
  const availableBelow = Math.max(
    0,
    window.innerHeight -
      rect.bottom -
      SLASH_MENU_GAP -
      SLASH_MENU_VIEWPORT_PADDING,
  );
  const availableAbove = Math.max(
    0,
    rect.top - SLASH_MENU_GAP - SLASH_MENU_VIEWPORT_PADDING,
  );
  const placement =
    availableBelow >= SLASH_MENU_MAX_HEIGHT ||
    availableBelow >= availableAbove
      ? "below"
      : "above";
  const availableHeight =
    placement === "below" ? availableBelow : availableAbove;
  const menuWidth = Math.min(
    SLASH_MENU_MAX_WIDTH,
    window.innerWidth - SLASH_MENU_VIEWPORT_PADDING * 2,
  );
  const left = Math.min(
    Math.max(rect.left, SLASH_MENU_VIEWPORT_PADDING),
    window.innerWidth - menuWidth - SLASH_MENU_VIEWPORT_PADDING,
  );

  return {
    anchorOffset:
      placement === "below"
        ? rect.bottom + SLASH_MENU_GAP
        : window.innerHeight - rect.top + SLASH_MENU_GAP,
    left,
    maxHeight: Math.min(SLASH_MENU_MAX_HEIGHT, availableHeight),
    placement,
    query,
  };
}

export function ProductContentSlashMenu() {
  const [editor] = useLexicalComposerContext();
  const [menu, setMenu] = useState<SlashMenuState | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const queryRef = useRef<string | null>(null);

  const visibleOptions = useMemo(() => {
    const normalizedQuery = menu?.query.trim().toLowerCase() ?? "";
    return productContentBlockOptions.filter((option) =>
      `${option.label} ${option.keywords}`
        .toLowerCase()
        .includes(normalizedQuery),
    );
  }, [menu?.query]);

  const selectBlockType = useCallback(
    (type: ProductContentBlockType) => {
      if (type === "image") {
        const nodeKey = editor.getEditorState().read(() => {
          const selection = $getSelection();
          if (!$isRangeSelection(selection)) {
            return null;
          }
          return selection.anchor.getNode().getTopLevelElement()?.getKey() ?? null;
        });
        if (nodeKey !== null) {
          editor.dispatchCommand(OPEN_PRODUCT_CONTENT_IMAGE_PICKER_COMMAND, {
            mode: "replace",
            nodeKey,
          });
        }
      } else {
        editor.update(() => {
          const selection = $getSelection();
          if (!$isRangeSelection(selection)) {
            return;
          }

          const block = selection.anchor.getNode().getTopLevelElement();
          if (block === null) {
            return;
          }

          block.clear();
          block.selectStart();
          applyProductContentBlockType(type);
        });
      }
      queryRef.current = null;
      setMenu(null);
    },
    [editor],
  );

  useEffect(() => {
    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => {
          const selection = $getSelection();
          const nativeSelection = window.getSelection();
          if (
            !$isRangeSelection(selection) ||
            !selection.isCollapsed() ||
            nativeSelection === null ||
            nativeSelection.rangeCount === 0
          ) {
            queryRef.current = null;
            setMenu(null);
            return;
          }

          const anchorNode = selection.anchor.getNode();
          if (!$isTextNode(anchorNode)) {
            queryRef.current = null;
            setMenu(null);
            return;
          }

          const textBeforeCursor = anchorNode
            .getTextContent()
            .slice(0, selection.anchor.offset);
          const match = /^\/([^\s/]*)$/.exec(textBeforeCursor);
          if (match === null) {
            queryRef.current = null;
            setMenu(null);
            return;
          }

          const rect = nativeSelection.getRangeAt(0).getBoundingClientRect();
          const query = match[1] ?? "";
          if (queryRef.current !== query) {
            queryRef.current = query;
            setActiveIndex(0);
          }
          setMenu(createSlashMenuState(rect, query));
        });
      }),
      editor.registerCommand(
        KEY_ARROW_DOWN_COMMAND,
        (event) => {
          if (menu === null || visibleOptions.length === 0) {
            return false;
          }
          event?.preventDefault();
          setActiveIndex((index) => (index + 1) % visibleOptions.length);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
      editor.registerCommand(
        KEY_ARROW_UP_COMMAND,
        (event) => {
          if (menu === null || visibleOptions.length === 0) {
            return false;
          }
          event?.preventDefault();
          setActiveIndex(
            (index) => (index - 1 + visibleOptions.length) % visibleOptions.length,
          );
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
      editor.registerCommand(
        KEY_ENTER_COMMAND,
        (event) => {
          const option = visibleOptions[activeIndex];
          if (menu === null || option === undefined) {
            return false;
          }
          event?.preventDefault();
          selectBlockType(option.type);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
      editor.registerCommand(
        KEY_ESCAPE_COMMAND,
        (event) => {
          if (menu === null) {
            return false;
          }
          event?.preventDefault();
          setMenu(null);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
    );
  }, [activeIndex, editor, menu, selectBlockType, visibleOptions]);

  if (menu === null) {
    return null;
  }

  return createPortal(
    <div
      className="fixed z-50"
      style={{
        left: menu.left,
        ...(menu.placement === "below"
          ? { top: menu.anchorOffset }
          : { bottom: menu.anchorOffset }),
      }}
    >
      <ProductContentBlockTypeMenu
        activeIndex={activeIndex}
        maxHeight={menu.maxHeight}
        query={menu.query}
        onActiveIndexChange={setActiveIndex}
        onSelect={selectBlockType}
      />
    </div>,
    document.body,
  );
}
