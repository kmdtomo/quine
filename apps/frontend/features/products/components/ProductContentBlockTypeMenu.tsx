import { useEffect, useRef } from "react";

import {
  Code2Icon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
  TypeIcon,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import type { ProductContentBlockType } from "../product-content-editor-actions";

type ProductContentBlockOption = {
  description: string;
  icon: LucideIcon;
  keywords: string;
  label: string;
  type: ProductContentBlockType;
};

export const productContentBlockOptions: ProductContentBlockOption[] = [
  {
    description: "通常の本文を追加",
    icon: TypeIcon,
    keywords: "text paragraph normal テキスト 本文",
    label: "Text",
    type: "paragraph",
  },
  {
    description: "大見出しを追加",
    icon: Heading1Icon,
    keywords: "heading title h1 見出し1",
    label: "Heading 1",
    type: "heading1",
  },
  {
    description: "中見出しを追加",
    icon: Heading2Icon,
    keywords: "heading title h2 見出し2",
    label: "Heading 2",
    type: "heading2",
  },
  {
    description: "小見出しを追加",
    icon: Heading3Icon,
    keywords: "heading title h3 見出し3",
    label: "Heading 3",
    type: "heading3",
  },
  {
    description: "箇条書きリストを追加",
    icon: ListIcon,
    keywords: "bullet list unordered 箇条書き",
    label: "Bulleted list",
    type: "bulletList",
  },
  {
    description: "番号付きリストを追加",
    icon: ListOrderedIcon,
    keywords: "number ordered list 番号",
    label: "Numbered list",
    type: "numberList",
  },
  {
    description: "引用を追加",
    icon: QuoteIcon,
    keywords: "quote citation 引用",
    label: "Quote",
    type: "quote",
  },
  {
    description: "画像をアップロードして追加",
    icon: ImageIcon,
    keywords: "image photo picture upload 画像 写真 アップロード",
    label: "Image",
    type: "image",
  },
  {
    description: "コードブロックを追加",
    icon: Code2Icon,
    keywords: "code source コード",
    label: "Code",
    type: "code",
  },
];

type ProductContentBlockTypeMenuProps = {
  activeIndex?: number;
  maxHeight?: number;
  onActiveIndexChange?: (index: number) => void;
  onSelect: (type: ProductContentBlockType) => void;
  query?: string;
};

export function ProductContentBlockTypeMenu({
  activeIndex,
  maxHeight,
  onActiveIndexChange,
  onSelect,
  query = "",
}: ProductContentBlockTypeMenuProps) {
  const activeItemRef = useRef<HTMLButtonElement>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const options = productContentBlockOptions.filter((option) =>
    `${option.label} ${option.keywords}`.toLowerCase().includes(normalizedQuery),
  );

  useEffect(() => {
    activeItemRef.current?.scrollIntoView({
      behavior: "auto",
      block: "nearest",
    });
  }, [activeIndex]);

  return (
    <div
      role="menu"
      aria-label="Block types"
      className="flex w-[min(18rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-xl border border-white/[0.1] bg-[#202020] p-1.5 shadow-2xl shadow-black/50"
      style={maxHeight === undefined ? undefined : { maxHeight }}
    >
      <p className="shrink-0 px-2.5 py-1.5 text-[11px] font-medium tracking-[0.08em] text-[#777777] uppercase">
        Basic blocks
      </p>
      <div
        className={cn(
          "overflow-y-auto",
          maxHeight === undefined ? "max-h-80" : "min-h-0 flex-1",
        )}
      >
        {options.map((option, index) => {
          const Icon = option.icon;
          const active = activeIndex === index;

          return (
            <button
              ref={active ? activeItemRef : undefined}
              key={option.type}
              type="button"
              role="menuitem"
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition",
                active ? "bg-white/[0.09]" : "hover:bg-white/[0.06]",
              )}
              onMouseEnter={() => onActiveIndexChange?.(index)}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => onSelect(option.type)}
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/[0.08] bg-[#171717] text-[#CFCFCF]">
                <Icon className="size-4.5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-medium text-[#F1F1F1]">
                  {option.label}
                </span>
                <span className="block truncate text-[11px] text-[#858585]">
                  {option.description}
                </span>
              </span>
            </button>
          );
        })}
        {options.length === 0 ? (
          <p className="px-3 py-5 text-center text-xs text-[#777777]">
            No matching block
          </p>
        ) : null}
      </div>
    </div>
  );
}
