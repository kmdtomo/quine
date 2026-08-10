import { useEffect, useRef } from "react";

import {
  Code2Icon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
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
    description: "Plain text block",
    icon: TypeIcon,
    keywords: "text paragraph normal テキスト 本文",
    label: "Text",
    type: "paragraph",
  },
  {
    description: "Large section heading",
    icon: Heading1Icon,
    keywords: "heading title h1 見出し1",
    label: "Heading 1",
    type: "heading1",
  },
  {
    description: "Medium section heading",
    icon: Heading2Icon,
    keywords: "heading title h2 見出し2",
    label: "Heading 2",
    type: "heading2",
  },
  {
    description: "Small section heading",
    icon: Heading3Icon,
    keywords: "heading title h3 見出し3",
    label: "Heading 3",
    type: "heading3",
  },
  {
    description: "Create a bulleted list",
    icon: ListIcon,
    keywords: "bullet list unordered 箇条書き",
    label: "Bulleted list",
    type: "bulletList",
  },
  {
    description: "Create a numbered list",
    icon: ListOrderedIcon,
    keywords: "number ordered list 番号",
    label: "Numbered list",
    type: "numberList",
  },
  {
    description: "Highlight a quotation",
    icon: QuoteIcon,
    keywords: "quote citation 引用",
    label: "Quote",
    type: "quote",
  },
  {
    description: "Write a code block",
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
