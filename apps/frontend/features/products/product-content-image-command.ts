import {
  $getRoot,
  $getSelection,
  $isRangeSelection,
  createCommand,
  type LexicalEditor,
  type NodeKey,
} from "lexical";

export type ProductContentImageInsertion = {
  mode: "after" | "replace";
  nodeKey: NodeKey;
};

export type ProductContentImageUploadResult = {
  altText: string;
  assetKey: string;
  src: string;
};

export const OPEN_PRODUCT_CONTENT_IMAGE_PICKER_COMMAND =
  createCommand<ProductContentImageInsertion>();

export const REMOVE_PRODUCT_CONTENT_IMAGE_COMMAND = createCommand<{
  nodeKey: NodeKey;
}>();

export function getDefaultProductContentImageInsertion(
  editor: LexicalEditor,
): ProductContentImageInsertion | null {
  return editor.getEditorState().read(() => {
    const selection = $getSelection();
    if ($isRangeSelection(selection)) {
      const selectedBlock = selection.anchor.getNode().getTopLevelElement();
      if (selectedBlock !== null) {
        return {
          mode:
            selectedBlock.getTextContent().trim().length === 0
              ? "replace"
              : "after",
          nodeKey: selectedBlock.getKey(),
        };
      }
    }

    const lastBlock = $getRoot().getLastChild();
    if (lastBlock === null) {
      return null;
    }
    return {
      mode: lastBlock.getTextContent().trim().length === 0 ? "replace" : "after",
      nodeKey: lastBlock.getKey(),
    };
  });
}
