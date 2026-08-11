"use client";

import { useEffect } from "react";

import { $isCodeNode } from "@lexical/code";
import {
  $generateNodesFromMarkdownString,
  type Transformer,
} from "@lexical/markdown";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $findMatchingParent,
  $getSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_HIGH,
  PASTE_COMMAND,
  PASTE_TAG,
} from "lexical";

const MARKDOWN_BLOCK_PATTERN =
  /(^|\n)\s{0,3}(?:#{1,6}\s+|>\s+|(?:[-+*]|\d+[.)])\s+|```|~~~)/;
const MARKDOWN_INLINE_PATTERN =
  /(?:\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|`[^`\n]+`|\[[^\]\n]+\]\([^\s)]+(?:\s+["'][^"']*["'])?\)|(?:^|\s)[*_][^*_\n]+[*_](?=\s|$))/;

function containsMarkdownSyntax(value: string) {
  return (
    MARKDOWN_BLOCK_PATTERN.test(value) || MARKDOWN_INLINE_PATTERN.test(value)
  );
}

export function ProductContentMarkdownPastePlugin({
  transformers,
}: {
  transformers: Transformer[];
}) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    return editor.registerCommand(
      PASTE_COMMAND,
      (event) => {
        if (!(event instanceof ClipboardEvent)) {
          return false;
        }

        const markdown = event.clipboardData?.getData("text/plain") ?? "";
        if (markdown.length === 0) {
          return false;
        }

        const selection = $getSelection();
        if (!$isRangeSelection(selection)) {
          return false;
        }

        const codeNode = $findMatchingParent(
          selection.anchor.getNode(),
          $isCodeNode,
        );
        if (codeNode !== null) {
          return false;
        }

        const html = event.clipboardData?.getData("text/html") ?? "";
        if (html.length > 0 && !containsMarkdownSyntax(markdown)) {
          return false;
        }

        event.preventDefault();
        editor.update(
          () => {
            const currentSelection = $getSelection();
            if (!$isRangeSelection(currentSelection)) {
              return;
            }

            const nodes = $generateNodesFromMarkdownString(
              markdown,
              transformers,
              true,
            );
            currentSelection.insertNodes(nodes);
          },
          { tag: PASTE_TAG },
        );

        return true;
      },
      COMMAND_PRIORITY_HIGH,
    );
  }, [editor, transformers]);

  return null;
}
