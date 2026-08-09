"use client";

import { useEffect } from "react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $isHeadingNode } from "@lexical/rich-text";
import { $setBlocksType } from "@lexical/selection";
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_HIGH,
  KEY_ENTER_COMMAND,
} from "lexical";

export function ProductContentEnterBehavior() {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    return editor.registerCommand(
      KEY_ENTER_COMMAND,
      (event) => {
        if (
          event === null ||
          event.shiftKey ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        ) {
          return false;
        }

        const selection = $getSelection();
        if (!$isRangeSelection(selection)) {
          return false;
        }

        const block = selection.anchor.getNode().getTopLevelElement();
        if (!$isHeadingNode(block)) {
          return false;
        }

        event.preventDefault();
        selection.insertParagraph();

        const nextSelection = $getSelection();
        if (!$isRangeSelection(nextSelection)) {
          return true;
        }

        const nextBlock = nextSelection.anchor.getNode().getTopLevelElement();
        if ($isHeadingNode(nextBlock)) {
          $setBlocksType(nextSelection, () => $createParagraphNode());
        }
        return true;
      },
      COMMAND_PRIORITY_HIGH,
    );
  }, [editor]);

  return null;
}
