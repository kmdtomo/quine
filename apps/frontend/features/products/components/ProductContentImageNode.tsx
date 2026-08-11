"use client";

import { useState, type ReactNode } from "react";
import { ImageOffIcon, Trash2Icon } from "lucide-react";

import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import {
  $applyNodeReplacement,
  DecoratorNode,
  type NodeKey,
  type SerializedLexicalNode,
} from "lexical";

import { cn } from "@/lib/utils";

import { REMOVE_PRODUCT_CONTENT_IMAGE_COMMAND } from "../product-content-image-command";

export type SerializedProductContentImageNode = SerializedLexicalNode & {
  altText: string;
  assetKey: string;
  src: string | null;
};

type ProductContentImageNodePayload = {
  altText: string;
  assetKey: string;
  src: string | null;
};

export class ProductContentImageNode extends DecoratorNode<ReactNode> {
  __altText: string;
  __assetKey: string;
  __src: string | null;

  static getType() {
    return "product-content-image";
  }

  static clone(node: ProductContentImageNode) {
    return new ProductContentImageNode(
      {
        altText: node.__altText,
        assetKey: node.__assetKey,
        src: node.__src,
      },
      node.__key,
    );
  }

  static importJSON(serializedNode: SerializedProductContentImageNode) {
    return $createProductContentImageNode({
      altText: serializedNode.altText,
      assetKey: serializedNode.assetKey,
      src: serializedNode.src,
    });
  }

  constructor(payload: ProductContentImageNodePayload, key?: NodeKey) {
    super(key);
    this.__altText = payload.altText;
    this.__assetKey = payload.assetKey;
    this.__src = payload.src;
  }

  createDOM() {
    const element = document.createElement("div");
    element.className = "relative my-4";
    return element;
  }

  updateDOM() {
    return false;
  }

  exportJSON(): SerializedProductContentImageNode {
    return {
      ...super.exportJSON(),
      altText: this.getAltText(),
      assetKey: this.getAssetKey(),
      src: this.getSrc(),
    };
  }

  getAltText() {
    return this.getLatest().__altText;
  }

  getAssetKey() {
    return this.getLatest().__assetKey;
  }

  getSrc() {
    return this.getLatest().__src;
  }

  getTextContent() {
    return this.getAltText();
  }

  isInline() {
    return false;
  }

  decorate() {
    return (
      <ProductContentImage
        altText={this.getAltText()}
        nodeKey={this.getKey()}
        src={this.getSrc()}
      />
    );
  }
}

export function $createProductContentImageNode(
  payload: ProductContentImageNodePayload,
) {
  return $applyNodeReplacement(new ProductContentImageNode(payload));
}

export function $isProductContentImageNode(
  node: unknown,
): node is ProductContentImageNode {
  return node instanceof ProductContentImageNode;
}

function ProductContentImage({
  altText,
  nodeKey,
  src,
}: {
  altText: string;
  nodeKey: NodeKey;
  src: string | null;
}) {
  const [editor] = useLexicalComposerContext();
  const [loadFailed, setLoadFailed] = useState(false);
  const editable = editor.isEditable();
  const missing = src === null || loadFailed;

  return (
    <figure
      className={cn(
        "group relative overflow-hidden rounded-[10px] border border-white/[0.08] bg-white/[0.035]",
        editable && "focus-within:border-white/[0.16]",
      )}
    >
      {missing ? (
        <div className="grid min-h-44 place-items-center px-6 py-10 text-center text-[#777777]">
          <div>
            <ImageOffIcon className="mx-auto size-6" aria-hidden="true" />
            <p className="mt-2 text-xs">画像を表示できません</p>
          </div>
        </div>
      ) : (
        <img
          src={src}
          alt={altText}
          draggable={false}
          className="mx-auto max-h-[680px] w-full object-contain"
          onError={() => setLoadFailed(true)}
        />
      )}

      {editable ? (
        <div className="absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
          <button
            type="button"
            aria-label="画像を削除"
            title="画像を削除"
            className="grid size-8 place-items-center rounded-lg border border-white/[0.1] bg-[#202020]/95 text-[#BDBDBD] shadow-lg transition hover:bg-[#2A2A2A] hover:text-red-300"
            onClick={() =>
              editor.dispatchCommand(REMOVE_PRODUCT_CONTENT_IMAGE_COMMAND, {
                nodeKey,
              })
            }
          >
            <Trash2Icon className="size-4" aria-hidden="true" />
          </button>
        </div>
      ) : null}
    </figure>
  );
}
