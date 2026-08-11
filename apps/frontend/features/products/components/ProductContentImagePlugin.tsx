"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ImageIcon,
  LoaderCircleIcon,
  Trash2Icon,
  UploadCloudIcon,
} from "lucide-react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $createParagraphNode,
  $getNearestNodeFromDOMNode,
  $getNodeByKey,
  $getRoot,
  $getSelection,
  $isNodeSelection,
  $isRangeSelection,
  COMMAND_PRIORITY_HIGH,
  COMMAND_PRIORITY_LOW,
  DRAGOVER_COMMAND,
  DROP_COMMAND,
  KEY_BACKSPACE_COMMAND,
  KEY_DELETE_COMMAND,
  PASTE_COMMAND,
  mergeRegister,
} from "lexical";

import {
  OPEN_PRODUCT_CONTENT_IMAGE_PICKER_COMMAND,
  REMOVE_PRODUCT_CONTENT_IMAGE_COMMAND,
  type ProductContentImageInsertion,
  type ProductContentImageUploadResult,
} from "../product-content-image-command";
import {
  $createProductContentImageNode,
  $isProductContentImageNode,
} from "./ProductContentImageNode";

type ProductContentImagePluginProps = {
  onDelete: (assetKey: string) => Promise<void>;
  onUpload: (file: File) => Promise<ProductContentImageUploadResult>;
};

export function ProductContentImagePlugin({
  onDelete,
  onUpload,
}: ProductContentImagePluginProps) {
  const [editor] = useLexicalComposerContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingInsertionRef = useRef<ProductContentImageInsertion | null>(null);
  const uploadingRef = useRef(false);
  const deletingNodeKeysRef = useRef(new Set<string>());
  const [dragActive, setDragActive] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingFileName, setUploadingFileName] = useState<string | null>(
    null,
  );
  const [uploadError, setUploadError] = useState<string | null>(null);

  const uploadAndInsert = useCallback(
    async (file: File, insertion: ProductContentImageInsertion) => {
      if (uploadingRef.current) {
        return;
      }
      uploadingRef.current = true;
      setUploading(true);
      setUploadingFileName(file.name);
      setUploadError(null);
      try {
        const image = await onUpload(file);
        editor.update(() => {
          const imageNode = $createProductContentImageNode({
            altText: image.altText,
            assetKey: image.assetKey,
            src: image.src,
          });
          const target = $getNodeByKey(insertion.nodeKey)?.getTopLevelElement();
          if (target === null || target === undefined) {
            $getRoot().append(imageNode);
          } else if (insertion.mode === "replace") {
            target.replace(imageNode);
          } else {
            target.insertAfter(imageNode);
          }

          const paragraph = $createParagraphNode();
          imageNode.insertAfter(paragraph);
          paragraph.select();
        });
      } catch {
        setUploadError("画像をアップロードできませんでした。");
      } finally {
        uploadingRef.current = false;
        setUploading(false);
        setUploadingFileName(null);
      }
    },
    [editor, onUpload],
  );

  const deleteImage = useCallback(
    async (nodeKey: string) => {
      if (deletingNodeKeysRef.current.has(nodeKey)) {
        return;
      }
      const image = editor.getEditorState().read(() => {
        const node = $getNodeByKey(nodeKey);
        if (!$isProductContentImageNode(node)) {
          return null;
        }
        const assetKey = node.getAssetKey();
        const hasAnotherReference = $getRoot()
          .getChildren()
          .some(
            (candidate) =>
              candidate.getKey() !== nodeKey &&
              $isProductContentImageNode(candidate) &&
              candidate.getAssetKey() === assetKey,
          );
        return { assetKey, hasAnotherReference };
      });
      if (image === null) {
        return;
      }

      deletingNodeKeysRef.current.add(nodeKey);
      setDeleting(true);
      setUploadError(null);
      try {
        if (!image.hasAnotherReference) {
          await onDelete(image.assetKey);
        }
        editor.update(() => {
          const node = $getNodeByKey(nodeKey);
          if (!$isProductContentImageNode(node)) {
            return;
          }
          node.remove();
          const root = $getRoot();
          if (root.getChildrenSize() === 0) {
            const paragraph = $createParagraphNode();
            root.append(paragraph);
            paragraph.select();
          }
        });
      } catch {
        setUploadError("画像を削除できませんでした。もう一度お試しください。");
      } finally {
        deletingNodeKeysRef.current.delete(nodeKey);
        setDeleting(deletingNodeKeysRef.current.size > 0);
      }
    },
    [editor, onDelete],
  );

  useEffect(() => {
    function handleDragEnter(event: DragEvent) {
      if (hasDraggedImage(event.dataTransfer)) {
        setDragActive(true);
      }
    }

    function handleDragLeave(event: DragEvent) {
      const rootElement = editor.getRootElement();
      if (
        rootElement !== null &&
        event.relatedTarget instanceof Node &&
        rootElement.contains(event.relatedTarget)
      ) {
        return;
      }
      setDragActive(false);
    }

    return editor.registerRootListener((rootElement, previousRootElement) => {
      previousRootElement?.removeEventListener("dragenter", handleDragEnter);
      previousRootElement?.removeEventListener("dragleave", handleDragLeave);
      rootElement?.addEventListener("dragenter", handleDragEnter);
      rootElement?.addEventListener("dragleave", handleDragLeave);
    });
  }, [editor]);

  useEffect(() => {
    return mergeRegister(
      editor.registerCommand(
        OPEN_PRODUCT_CONTENT_IMAGE_PICKER_COMMAND,
        (insertion) => {
          if (!uploadingRef.current) {
            pendingInsertionRef.current = insertion;
            inputRef.current?.click();
          }
          return true;
        },
        COMMAND_PRIORITY_LOW,
      ),
      editor.registerCommand(
        REMOVE_PRODUCT_CONTENT_IMAGE_COMMAND,
        ({ nodeKey }) => {
          void deleteImage(nodeKey);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
      editor.registerCommand(
        KEY_BACKSPACE_COMMAND,
        (event) => {
          const nodeKey = getSelectedImageNodeKey();
          if (nodeKey === null) {
            return false;
          }
          event?.preventDefault();
          void deleteImage(nodeKey);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
      editor.registerCommand(
        KEY_DELETE_COMMAND,
        (event) => {
          const nodeKey = getSelectedImageNodeKey();
          if (nodeKey === null) {
            return false;
          }
          event?.preventDefault();
          void deleteImage(nodeKey);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
      editor.registerCommand(
        DRAGOVER_COMMAND,
        (event) => {
          if (!hasDraggedImage(event.dataTransfer)) {
            return false;
          }
          event.preventDefault();
          if (event.dataTransfer !== null) {
            event.dataTransfer.dropEffect = "copy";
          }
          setDragActive(true);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
      editor.registerCommand(
        DROP_COMMAND,
        (event) => {
          const file = getDraggedImage(event.dataTransfer);
          if (file === null || uploadingRef.current) {
            setDragActive(false);
            return false;
          }
          const insertion =
            getDropInsertion(event) ?? getSelectionInsertion();
          if (insertion === null) {
            setDragActive(false);
            return false;
          }
          event.preventDefault();
          setDragActive(false);
          void uploadAndInsert(file, insertion);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
      editor.registerCommand(
        PASTE_COMMAND,
        (event) => {
          if (!(event instanceof ClipboardEvent) || uploadingRef.current) {
            return false;
          }
          const file = Array.from(event.clipboardData?.files ?? []).find(
            (candidate) => candidate.type.startsWith("image/"),
          );
          if (file === undefined) {
            return false;
          }

          const insertion = getSelectionInsertion();
          if (insertion === null) {
            return false;
          }
          event.preventDefault();
          void uploadAndInsert(file, insertion);
          return true;
        },
        COMMAND_PRIORITY_HIGH,
      ),
    );
  }, [deleteImage, editor, uploadAndInsert]);

  return (
    <>
      {dragActive ? (
        <div className="pointer-events-none absolute inset-3 z-50 grid place-items-center rounded-xl border-2 border-dashed border-[#39D98A]/70 bg-[#10251C]/95 shadow-2xl shadow-black/40">
          <div className="text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#39D98A]/12 text-[#39D98A]">
              <UploadCloudIcon className="size-6" aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-semibold text-white">
              ここに画像をドロップ
            </p>
            <p className="mt-1 text-xs text-[#9AA9A1]">
              ドロップした位置へ追加します
            </p>
          </div>
        </div>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          const insertion = pendingInsertionRef.current;
          event.currentTarget.value = "";
          pendingInsertionRef.current = null;
          if (file !== undefined && insertion !== null) {
            void uploadAndInsert(file, insertion);
          }
        }}
      />
      {uploading ? (
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-3 z-50 grid place-items-center rounded-xl border border-[#39D98A]/25 bg-[#101713]/90 px-6 text-center shadow-2xl shadow-black/50 backdrop-blur-[2px]"
        >
          <div className="max-w-sm rounded-xl border border-white/[0.08] bg-[#202020] px-8 py-6 shadow-xl">
            <span className="mx-auto grid size-11 place-items-center rounded-full bg-[#39D98A]/10 text-[#39D98A]">
              <LoaderCircleIcon
                className="size-5 animate-spin"
                aria-hidden="true"
              />
            </span>
            <p className="mt-3 text-sm font-semibold text-white">
              画像をアップロード中…
            </p>
            {uploadingFileName ? (
              <p className="mt-1 max-w-64 truncate text-xs text-[#858585]">
                {uploadingFileName}
              </p>
            ) : null}
          </div>
        </div>
      ) : deleting ? (
        <div
          role="status"
          className="pointer-events-none absolute top-3 right-3 z-40 flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#202020]/95 px-3 py-2 text-xs text-[#D8D8D8] shadow-xl"
        >
          <Trash2Icon className="size-3.5 text-red-300" />
          画像を完全に削除中…
        </div>
      ) : uploadError ? (
        <div
          role="alert"
          className="absolute top-3 right-3 z-40 flex items-center gap-2 rounded-lg border border-red-400/20 bg-[#2A1D1D]/95 px-3 py-2 text-xs text-red-200 shadow-xl"
        >
          <ImageIcon className="size-3.5" />
          {uploadError}
        </div>
      ) : null}
    </>
  );
}

function getSelectionInsertion(): ProductContentImageInsertion | null {
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) {
    return null;
  }
  const block = selection.anchor.getNode().getTopLevelElement();
  if (block === null) {
    return null;
  }
  return {
    mode: block.getTextContent().trim().length === 0 ? "replace" : "after",
    nodeKey: block.getKey(),
  };
}

function getDropInsertion(event: DragEvent): ProductContentImageInsertion | null {
  if (!(event.target instanceof Node)) {
    return null;
  }
  const block = $getNearestNodeFromDOMNode(event.target)?.getTopLevelElement();
  if (block === null || block === undefined) {
    return null;
  }
  return {
    mode: block.getTextContent().trim().length === 0 ? "replace" : "after",
    nodeKey: block.getKey(),
  };
}

function getSelectedImageNodeKey() {
  const selection = $getSelection();
  if ($isNodeSelection(selection)) {
    const image = selection.getNodes().find($isProductContentImageNode);
    return image?.getKey() ?? null;
  }
  return null;
}

function hasDraggedImage(dataTransfer: DataTransfer | null) {
  if (dataTransfer === null) {
    return false;
  }
  return (
    Array.from(dataTransfer.items).some(
      (item) => item.kind === "file" && item.type.startsWith("image/"),
    ) ||
    Array.from(dataTransfer.files).some((file) =>
      file.type.startsWith("image/"),
    )
  );
}

function getDraggedImage(dataTransfer: DataTransfer | null) {
  if (dataTransfer === null) {
    return null;
  }
  return (
    Array.from(dataTransfer.files).find((file) =>
      file.type.startsWith("image/"),
    ) ?? null
  );
}
