"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  $isCodeNode,
  CodeNode,
  PrismTokenizer,
  registerCodeHighlighting,
} from "@lexical/code";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $getNodeByKey,
  $getSelection,
  $isRangeSelection,
  $nodesOfType,
  COMMAND_PRIORITY_LOW,
  SELECTION_CHANGE_COMMAND,
  mergeRegister,
  type NodeKey,
} from "lexical";

import {
  normalizeProductContentCodeLanguage,
  PRODUCT_CONTENT_PLAIN_TEXT_LANGUAGE,
} from "../product-content-code-languages";
import {
  ProductContentCodeToolbar,
  type ProductContentCodeCopyState,
} from "./ProductContentCodeToolbar";

type CodeToolbarState = {
  key: NodeKey;
  language: string | undefined;
  left: number;
  top: number;
};

const TOOLBAR_VIEWPORT_PADDING = 12;

export function ProductContentCodeBlockPlugin({
  readOnly = false,
}: {
  readOnly?: boolean;
}) {
  const [editor] = useLexicalComposerContext();
  const toolbarRef = useRef<HTMLDivElement>(null);
  const copyResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [toolbar, setToolbar] = useState<CodeToolbarState | null>(null);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [copyState, setCopyState] =
    useState<ProductContentCodeCopyState>("idle");

  const updateToolbar = useCallback(() => {
    if (readOnly) {
      setToolbar(null);
      return;
    }

    const nextToolbar = editor.getEditorState().read(() => {
      const selection = $getSelection();
      if (!$isRangeSelection(selection)) {
        return null;
      }

      const block = selection.anchor.getNode().getTopLevelElement();
      if (!$isCodeNode(block)) {
        return null;
      }

      const element = editor.getElementByKey(block.getKey());
      if (element === null) {
        return null;
      }

      const rect = element.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
        return null;
      }

      return {
        key: block.getKey(),
        language: block.getLanguage() ?? undefined,
        left: Math.min(
          rect.right - 8,
          window.innerWidth - TOOLBAR_VIEWPORT_PADDING,
        ),
        top: Math.max(
          TOOLBAR_VIEWPORT_PADDING,
          Math.min(rect.top + 8, rect.bottom - 40),
        ),
      };
    });

    if (nextToolbar !== null) {
      setToolbar(nextToolbar);
      return;
    }

    if (!languageMenuOpen) {
      setToolbar(null);
    }
  }, [editor, languageMenuOpen, readOnly]);

  useEffect(() => {
    const tokenizer = {
      ...PrismTokenizer,
      defaultLanguage: null,
    };
    const unregister = mergeRegister(
      editor.registerNodeTransform(CodeNode, (node) => {
        const language = node.getLanguage();
        if (language === null || language === undefined) {
          return;
        }

        const normalizedLanguage = normalizeProductContentCodeLanguage(language);
        if (normalizedLanguage !== language) {
          node.setLanguage(normalizedLanguage);
        }
      }),
      registerCodeHighlighting(editor, tokenizer),
    );

    editor.update(() => {
      for (const node of $nodesOfType(CodeNode)) {
        node.setLanguage(node.getLanguage());
      }
    });

    return unregister;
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

  useEffect(() => {
    function closeLanguageMenu(event: MouseEvent) {
      if (
        event.target instanceof Node &&
        toolbarRef.current?.contains(event.target)
      ) {
        return;
      }
      setLanguageMenuOpen(false);
    }

    function closeLanguageMenuOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLanguageMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", closeLanguageMenu);
    document.addEventListener("keydown", closeLanguageMenuOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeLanguageMenu);
      document.removeEventListener("keydown", closeLanguageMenuOnEscape);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyResetTimerRef.current !== null) {
        clearTimeout(copyResetTimerRef.current);
      }
    };
  }, []);

  if (readOnly || toolbar === null) {
    return null;
  }

  const activeToolbar = toolbar;
  const activeLanguage =
    activeToolbar.language ?? PRODUCT_CONTENT_PLAIN_TEXT_LANGUAGE;

  function selectLanguage(language: string) {
    editor.update(() => {
      const node = $getNodeByKey(activeToolbar.key);
      if ($isCodeNode(node)) {
        node.setLanguage(
          language === PRODUCT_CONTENT_PLAIN_TEXT_LANGUAGE
            ? undefined
            : language,
        );
      }
    });
    setLanguageMenuOpen(false);
  }

  async function copyCode() {
    const code = editor.getEditorState().read(() => {
      const node = $getNodeByKey(activeToolbar.key);
      return $isCodeNode(node) ? node.getTextContent() : null;
    });
    if (code === null) {
      return;
    }

    try {
      await navigator.clipboard.writeText(code);
      scheduleCopyStateReset("copied");
    } catch {
      scheduleCopyStateReset("error");
    }
  }

  function scheduleCopyStateReset(nextState: ProductContentCodeCopyState) {
    if (copyResetTimerRef.current !== null) {
      clearTimeout(copyResetTimerRef.current);
    }
    setCopyState(nextState);
    copyResetTimerRef.current = setTimeout(() => {
      setCopyState("idle");
      copyResetTimerRef.current = null;
    }, 1600);
  }

  return createPortal(
    <ProductContentCodeToolbar
      activeLanguage={activeLanguage}
      copyState={copyState}
      languageMenuOpen={languageMenuOpen}
      left={activeToolbar.left}
      toolbarRef={toolbarRef}
      top={activeToolbar.top}
      onCopy={() => void copyCode()}
      onLanguageMenuToggle={() => setLanguageMenuOpen((open) => !open)}
      onLanguageSelect={selectLanguage}
    />,
    document.body,
  );
}
