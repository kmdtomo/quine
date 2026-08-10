"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  $convertFromMarkdownString,
  $convertToMarkdownString,
} from "@lexical/markdown";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { ContentEditable } from "@lexical/react/LexicalContentEditable";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { LinkPlugin } from "@lexical/react/LexicalLinkPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { MarkdownShortcutPlugin } from "@lexical/react/LexicalMarkdownShortcutPlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $createParagraphNode,
  $getRoot,
  type EditorState,
} from "lexical";

import { cn } from "@/lib/utils";

import {
  productContentEditorNodes,
  productContentEditorTheme,
  productContentMarkdownTransformers,
} from "../product-content-editor-config";
import { ProductContentBlockControls } from "./ProductContentBlockControls";
import { ProductContentCodeBlockPlugin } from "./ProductContentCodeBlockPlugin";
import { ProductContentEmptyParagraphHint } from "./ProductContentEmptyParagraphHint";
import { ProductContentEnterBehavior } from "./ProductContentEnterBehavior";
import { ProductContentInlineToolbar } from "./ProductContentInlineToolbar";
import { ProductContentSlashMenu } from "./ProductContentSlashMenu";

type ProductContentEditorProps =
  | {
      onChange: (value: string) => void;
      readOnly?: false;
      value: string;
    }
  | {
      onChange?: never;
      readOnly: true;
      value: string;
    };

export function ProductContentEditor({
  onChange,
  readOnly = false,
  value,
}: ProductContentEditorProps) {
  const [initialValue] = useState(value);
  const initialConfig = useMemo(
    () => ({
      editorState: () => {
        if (initialValue.length > 0) {
          $convertFromMarkdownString(
            initialValue,
            productContentMarkdownTransformers,
            undefined,
            true,
          );
          return;
        }

        $getRoot().append($createParagraphNode());
      },
      editable: !readOnly,
      namespace: readOnly
        ? "QuineProductContentDisplay"
        : "QuineProductContentEditor",
      nodes: productContentEditorNodes,
      onError: (error: Error) => {
        throw error;
      },
      theme: productContentEditorTheme,
    }),
    [initialValue, readOnly],
  );

  return (
    <LexicalComposer initialConfig={initialConfig}>
      <ProductContentEditorShell
        value={value}
        onChange={onChange}
        readOnly={readOnly}
      />
    </LexicalComposer>
  );
}

function ProductContentEditorShell({
  onChange,
  readOnly,
  value,
}: {
  onChange: ((value: string) => void) | undefined;
  readOnly: boolean;
  value: string;
}) {
  const [anchorElement, setAnchorElement] = useState<HTMLDivElement | null>(null);
  const handleChange = useCallback(
    (editorState: EditorState) => {
      if (onChange === undefined) {
        return;
      }
      const markdown = editorState.read(() =>
        $convertToMarkdownString(
          productContentMarkdownTransformers,
          undefined,
          true,
        ),
      );

      if (markdown !== value) {
        onChange(markdown);
      }
    },
    [onChange, value],
  );

  return (
    <div
      className={cn(
        "rounded-xl border border-white/[0.08] bg-[#111111] transition-colors",
        !readOnly && "focus-within:border-white/[0.16]",
      )}
    >
      <div
        ref={setAnchorElement}
        className="relative min-h-[480px] overflow-visible"
      >
        <div className="w-full px-8 py-9 max-sm:px-5">
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                aria-label="Product content"
                aria-readonly={readOnly}
                className={cn(
                  "min-h-[410px] outline-none selection:bg-[#39D98A]/30",
                  readOnly ? "caret-transparent" : "caret-white",
                )}
              />
            }
            placeholder={
              <div className="pointer-events-none absolute top-9 right-8 left-8 text-[16px] leading-6 text-[#5C5C5C] max-sm:right-5 max-sm:left-5">
                {readOnly
                  ? "No content yet"
                  : "Type to write, or press / for blocks"}
              </div>
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
        </div>

        <LinkPlugin />
        <ListPlugin />
        <ProductContentCodeBlockPlugin readOnly={readOnly} />
        {!readOnly && onChange !== undefined ? (
          <>
            <HistoryPlugin />
            <MarkdownShortcutPlugin
              transformers={productContentMarkdownTransformers}
            />
            <ProductContentMarkdownSyncPlugin onChange={handleChange} />
            <ProductContentEmptyParagraphHint />
            <ProductContentEnterBehavior />
            <ProductContentInlineToolbar />
            <ProductContentSlashMenu />
            {anchorElement !== null ? (
              <ProductContentBlockControls anchorElement={anchorElement} />
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}

function ProductContentMarkdownSyncPlugin({
  onChange,
}: {
  onChange: (editorState: EditorState) => void;
}) {
  const [editor] = useLexicalComposerContext();

  useEffect(() => {
    return editor.registerUpdateListener(
      ({ dirtyElements, dirtyLeaves, editorState }) => {
        if (dirtyElements.size === 0 && dirtyLeaves.size === 0) {
          return;
        }

        onChange(editorState);
      },
    );
  }, [editor, onChange]);

  return null;
}
