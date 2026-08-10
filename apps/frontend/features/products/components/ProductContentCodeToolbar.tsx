"use client";

import type { RefObject } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  XIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

import { productContentCodeLanguageOptions } from "../product-content-code-languages";

export type ProductContentCodeCopyState = "copied" | "error" | "idle";

type ProductContentCodeToolbarProps = {
  activeLanguage: string;
  copyState: ProductContentCodeCopyState;
  languageMenuOpen: boolean;
  left: number;
  onCopy: () => void;
  onLanguageMenuToggle: () => void;
  onLanguageSelect: (language: string) => void;
  toolbarRef: RefObject<HTMLDivElement | null>;
  top: number;
};

export function ProductContentCodeToolbar({
  activeLanguage,
  copyState,
  languageMenuOpen,
  left,
  onCopy,
  onLanguageMenuToggle,
  onLanguageSelect,
  toolbarRef,
  top,
}: ProductContentCodeToolbarProps) {
  const activeLanguageLabel =
    productContentCodeLanguageOptions.find(
      (option) => option.value === activeLanguage,
    )?.label ?? activeLanguage;

  return (
    <div
      ref={toolbarRef}
      role="toolbar"
      aria-label="コードブロックの操作"
      className="fixed z-40 -translate-x-full"
      style={{ left, top }}
      onMouseDown={(event) => event.preventDefault()}
    >
      <div className="flex h-8 items-center rounded-md border border-white/[0.09] bg-[#252525] p-0.5 shadow-lg shadow-black/40">
        <div className="relative">
          <button
            type="button"
            aria-expanded={languageMenuOpen}
            aria-haspopup="listbox"
            className="flex h-7 items-center gap-1.5 rounded px-2.5 text-[11px] font-medium text-[#D0D0D0] transition hover:bg-white/[0.07] hover:text-white"
            onClick={onLanguageMenuToggle}
          >
            {activeLanguageLabel}
            <ChevronDownIcon
              className="size-3.5 text-[#8A8A8A]"
              aria-hidden="true"
            />
          </button>

          {languageMenuOpen ? (
            <div className="absolute top-full right-0 mt-2 w-52 overflow-hidden rounded-lg border border-white/[0.1] bg-[#242424] p-1.5 shadow-2xl shadow-black/60">
              <p className="px-2 py-1.5 text-[10px] font-medium tracking-[0.08em] text-[#777777] uppercase">
                コード言語
              </p>
              <div
                role="listbox"
                aria-label="コード言語"
                className="max-h-64 overflow-y-auto"
              >
                {productContentCodeLanguageOptions.map((option) => {
                  const selected = option.value === activeLanguage;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className={cn(
                        "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[12px] transition",
                        selected
                          ? "bg-white/[0.09] text-white"
                          : "text-[#C9C9C9] hover:bg-white/[0.06] hover:text-white",
                      )}
                      onClick={() => onLanguageSelect(option.value)}
                    >
                      {option.label}
                      {selected ? (
                        <CheckIcon
                          className="size-3.5 text-[#A8A8A8]"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        <span className="mx-0.5 h-4 w-px bg-white/[0.09]" aria-hidden="true" />
        <button
          type="button"
          aria-label={
            copyState === "copied"
              ? "コピーしました"
              : copyState === "error"
                ? "コピーできませんでした"
                : "コードをコピー"
          }
          title="コードをコピー"
          className={cn(
            "grid size-7 place-items-center rounded text-[#999999] transition hover:bg-white/[0.07] hover:text-white",
            copyState === "copied" && "text-[#83DDAE]",
            copyState === "error" && "text-red-300",
          )}
          onClick={onCopy}
        >
          {copyState === "copied" ? (
            <CheckIcon className="size-3.5" aria-hidden="true" />
          ) : copyState === "error" ? (
            <XIcon className="size-3.5" aria-hidden="true" />
          ) : (
            <CopyIcon className="size-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
