import { ArrowRightIcon } from "lucide-react";

import { CompactEditorHeader } from "@/components/app/CompactEditorHeader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { FilterMode } from "../tech-stack-types";

type TechStackEditHeaderProps = {
  filterMode: FilterMode;
  onBack: () => void;
  onFilterModeChange: (mode: FilterMode) => void;
  onNext?: () => void;
  selectedCount: number;
};

export function TechStackEditHeader({
  filterMode,
  onBack,
  onFilterModeChange,
  onNext,
  selectedCount,
}: TechStackEditHeaderProps) {
  return (
    <CompactEditorHeader
      onBack={onBack}
      actions={
        <>
          <div
            className="inline-flex h-10 items-center rounded-xl border border-white/[0.14] bg-black/45 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            role="tablist"
            aria-label="Tech stack editor mode"
          >
            <button
              type="button"
              className={cn(
                "inline-flex h-8 min-w-[76px] items-center justify-center rounded-lg px-4 text-[13px] font-semibold text-[#929292] transition hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none",
                filterMode === "all" &&
                  "bg-white text-[#171717] shadow-[0_1px_4px_rgba(0,0,0,0.35)] hover:bg-zinc-100 hover:text-[#171717]",
              )}
              role="tab"
              aria-selected={filterMode === "all"}
              onClick={() => onFilterModeChange("all")}
            >
              Select
            </button>
            <button
              type="button"
              className={cn(
                "inline-flex h-8 min-w-[108px] items-center justify-center rounded-lg px-4 text-[13px] font-semibold text-[#929292] transition hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:outline-none",
                filterMode === "selected" &&
                  "bg-white text-[#171717] shadow-[0_1px_4px_rgba(0,0,0,0.35)] hover:bg-zinc-100 hover:text-[#171717]",
              )}
              role="tab"
              aria-selected={filterMode === "selected"}
              onClick={() => onFilterModeChange("selected")}
            >
              Arrange
              <span
                className={cn(
                  "ml-2 grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[10px] font-bold tabular-nums",
                  filterMode === "selected"
                    ? "bg-black/10 text-[#171717]"
                    : "bg-white/[0.08] text-[#A8A8A8]",
                )}
              >
                {selectedCount}
              </span>
            </button>
          </div>

          {onNext ? (
            <Button
              type="button"
              className="bg-white text-zinc-950 hover:bg-zinc-100"
              onClick={onNext}
            >
              Next
              <ArrowRightIcon aria-hidden="true" />
            </Button>
          ) : null}
        </>
      }
    />
  );
}
