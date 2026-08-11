import {
  $copyNode,
  $createParagraphNode,
  $getNearestNodeFromDOMNode,
  $getRoot,
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  type LexicalEditor,
  type LexicalNode,
} from "lexical";

import { $createCodeNode } from "@lexical/code";
import { $insertList, $removeList } from "@lexical/list";
import { $setBlocksType } from "@lexical/selection";
import { $createHeadingNode, $createQuoteNode } from "@lexical/rich-text";

import { $isProductContentImageNode } from "./components/ProductContentImageNode";

export type ProductContentBlockType =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "numberList"
  | "quote"
  | "code"
  | "image";

export function applyProductContentBlockType(
  type: ProductContentBlockType,
): boolean {
  if (type === "image") {
    return false;
  }
  const selection = $getSelection();
  if (!$isRangeSelection(selection)) {
    return false;
  }

  if (type === "bulletList") {
    $insertList("bullet");
    return true;
  }

  if (type === "numberList") {
    $insertList("number");
    return true;
  }

  $removeList();
  const nextSelection = $getSelection();
  if (!$isRangeSelection(nextSelection)) {
    return false;
  }

  switch (type) {
    case "code":
      $setBlocksType(nextSelection, () => $createCodeNode());
      break;
    case "heading1":
      $setBlocksType(nextSelection, () => $createHeadingNode("h1"));
      break;
    case "heading2":
      $setBlocksType(nextSelection, () => $createHeadingNode("h2"));
      break;
    case "heading3":
      $setBlocksType(nextSelection, () => $createHeadingNode("h3"));
      break;
    case "paragraph":
      $setBlocksType(nextSelection, () => $createParagraphNode());
      break;
    case "quote":
      $setBlocksType(nextSelection, () => $createQuoteNode());
      break;
  }

  return true;
}

export function getProductContentBlockKey(
  editor: LexicalEditor,
  blockElement: HTMLElement,
) {
  return editor.getEditorState().read(
    () => {
      const blockNode = getTopLevelBlockNode(blockElement);
      return blockNode?.getKey() ?? null;
    },
    { editor },
  );
}

export function isProductContentImageBlock(
  editor: LexicalEditor,
  blockElement: HTMLElement,
) {
  return editor.getEditorState().read(
    () => $isProductContentImageNode(getTopLevelBlockNode(blockElement)),
    { editor },
  );
}

export function insertProductContentBlockAfter(
  editor: LexicalEditor,
  blockElement: HTMLElement,
  type: ProductContentBlockType,
): void {
  editor.update(() => {
    const blockNode = getTopLevelBlockNode(blockElement);
    if (blockNode === null) {
      return;
    }

    const paragraph = $createParagraphNode();
    blockNode.insertAfter(paragraph);
    paragraph.select();
    applyProductContentBlockType(type);
  });
}

export function transformProductContentBlock(
  editor: LexicalEditor,
  blockElement: HTMLElement,
  type: ProductContentBlockType,
): void {
  editor.update(() => {
    const blockNode = getTopLevelBlockNode(blockElement);
    if (blockNode === null) {
      return;
    }

    if ($isProductContentImageNode(blockNode)) {
      const paragraph = $createParagraphNode();
      blockNode.replace(paragraph);
      paragraph.select();
      applyProductContentBlockType(type);
      return;
    }

    blockNode.selectStart();
    applyProductContentBlockType(type);
  });
}

export function duplicateProductContentBlock(
  editor: LexicalEditor,
  blockElement: HTMLElement,
): void {
  editor.update(() => {
    const blockNode = getTopLevelBlockNode(blockElement);
    if (blockNode === null) {
      return;
    }

    const copy = copyProductContentNodeTree(blockNode);
    blockNode.insertAfter(copy);
    copy.selectEnd();
  });
}

export function removeProductContentBlock(
  editor: LexicalEditor,
  blockElement: HTMLElement,
): void {
  editor.update(() => {
    const blockNode = getTopLevelBlockNode(blockElement);
    if (blockNode === null) {
      return;
    }

    blockNode.remove();
    const root = $getRoot();
    if (root.getChildrenSize() === 0) {
      const paragraph = $createParagraphNode();
      root.append(paragraph);
      paragraph.select();
    }
  });
}

function getTopLevelBlockNode(blockElement: HTMLElement) {
  const node = $getNearestNodeFromDOMNode(blockElement);
  return node?.getTopLevelElement() ?? null;
}

function copyProductContentNodeTree<T extends LexicalNode>(node: T): T {
  const copy = $copyNode(node);
  if ($isElementNode(node) && $isElementNode(copy)) {
    copy.append(...node.getChildren().map(copyProductContentNodeTree));
  }
  return copy;
}
