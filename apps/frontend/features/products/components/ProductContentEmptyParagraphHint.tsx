"use client";

import { useEffect } from "react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $getRoot,
  $getSelection,
  $isParagraphNode,
  $isRangeSelection,
  BLUR_COMMAND,
  COMMAND_PRIORITY_LOW,
  FOCUS_COMMAND,
  mergeRegister,
  type EditorState,
} from "lexical";

const EMPTY_PARAGRAPH_HINT = "入力を開始するか、「/」でブロックを選択";
const EMPTY_PARAGRAPH_HINT_ATTRIBUTE = "data-empty-paragraph-hint";

export function ProductContentEmptyParagraphHint() {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    let hintedElement: HTMLElement | null = null;

    function clearHint() {
      hintedElement?.removeAttribute(EMPTY_PARAGRAPH_HINT_ATTRIBUTE);
      hintedElement = null;
    }

    function updateHint(editorState: EditorState) {
      const paragraphKey = editorState.read(() => {
        const selection = $getSelection();
        if (!$isRangeSelection(selection) || !selection.isCollapsed()) {
          return null;
        }

        const paragraph = selection.anchor.getNode().getTopLevelElement();
        if (
          !$isParagraphNode(paragraph) ||
          paragraph.getTextContentSize() > 0 ||
          $getRoot().getChildrenSize() === 1
        ) {
          return null;
        }

        return paragraph.getKey();
      });
      const nextElement =
        paragraphKey === null ? null : editor.getElementByKey(paragraphKey);

      if (hintedElement !== nextElement) {
        clearHint();
      }
      if (nextElement !== null) {
        nextElement.setAttribute(
          EMPTY_PARAGRAPH_HINT_ATTRIBUTE,
          EMPTY_PARAGRAPH_HINT,
        );
        hintedElement = nextElement;
      }
    }

    return mergeRegister(
      editor.registerUpdateListener(({ editorState }) => {
        updateHint(editorState);
      }),
      editor.registerCommand(
        FOCUS_COMMAND,
        () => {
          updateHint(editor.getEditorState());
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        BLUR_COMMAND,
        () => {
          clearHint();
          return false;
        },
        COMMAND_PRIORITY_LOW,
      ),
      clearHint,
    );
  }, [editor]);

  return null;
}
