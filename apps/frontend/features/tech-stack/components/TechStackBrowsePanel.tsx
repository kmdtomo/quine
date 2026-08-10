"use client";

import { ListFilterIcon } from "lucide-react";

import type { TechnologyCategory } from "@data/tech-stack";

import { FilterSearchInput } from "@/components/controls/ListFilterControls";
import { cn } from "@/lib/utils";

import type {
  FilterMode,
  SelectedTechnology,
  SelectedTechnologyGroup,
  TechnologyGridItem,
} from "../tech-stack-types";
import { TechStackCategoryList } from "./TechStackCategoryList";
import { TechStackGrid } from "./TechStackGrid";
import { TechStackSortSection } from "./TechStackSortSection";

type TechStackBrowsePanelProps = {
  activeCategoryKey: string;
  categories: readonly TechnologyCategory[];
  emptyText: string;
  emptyTitle: string;
  filterMode: FilterMode;
  groupedSelected: SelectedTechnologyGroup[];
  onCategoryChange: (categoryKey: string) => void;
  onFilterModeChange: (mode: FilterMode) => void;
  onRemoveTechnology: (technologyKey: string) => void;
  onReorderTechnologies: (technologyKeys: string[]) => void;
  onSearchChange: (value: string) => void;
  onTechnologyYearsChange: (technologyKey: string, years: number | null) => void;
  onToggleTechnology: (technologyKey: string) => void;
  search: string;
  selectedKeys: Set<string>;
  selectedTechnologies: SelectedTechnology[];
  showFilterControls?: boolean;
  technologies: readonly TechnologyGridItem[];
};

export function TechStackBrowsePanel({
  activeCategoryKey,
  categories,
  emptyText,
  emptyTitle,
  filterMode,
  groupedSelected,
  onCategoryChange,
  onFilterModeChange,
  onRemoveTechnology,
  onReorderTechnologies,
  onSearchChange,
  onTechnologyYearsChange,
  onToggleTechnology,
  search,
  selectedKeys,
  selectedTechnologies,
  showFilterControls = true,
  technologies,
}: TechStackBrowsePanelProps) {
  const sortMode = filterMode === "selected" && search.length === 0;

  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.06] bg-[linear-gradient(180deg,rgba(39,39,39,0.6),rgba(33,33,33,0.6))] backdrop-blur-[20px]">
      {sortMode ? null : (
        <div className="flex items-center gap-3 border-b border-white/[0.05] px-5 py-4 max-md:flex-col max-md:items-stretch">
          <FilterSearchInput
            ariaLabel="Search technologies"
            className="min-w-0"
            inputClassName="border-white/[0.06]"
            placeholder="Search 140+ technologies..."
            shortcut
            value={search}
            onValueChange={onSearchChange}
          />

          {showFilterControls ? (
            <div
              className="flex shrink-0 gap-0.5 rounded-full border border-white/[0.06] bg-black/30 p-[3px]"
              role="tablist"
              aria-label="Filter"
            >
              <button
                type="button"
                className={cn(
                  "inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#999] transition hover:text-[#D0D0D0]",
                  filterMode === "all" &&
                    "bg-white/[0.08] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.2)]",
                )}
                role="tab"
                aria-selected={filterMode === "all"}
                onClick={() => onFilterModeChange("all")}
              >
                All
              </button>
              <button
                type="button"
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap text-[#999] transition hover:text-[#D0D0D0]",
                  filterMode === "selected" &&
                    "bg-white/[0.08] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06),0_1px_2px_rgba(0,0,0,0.2)]",
                )}
                role="tab"
                aria-selected={filterMode === "selected"}
                onClick={() => onFilterModeChange("selected")}
              >
                <ListFilterIcon
                  className={cn(
                    "size-[13px] opacity-70",
                    filterMode === "selected" && "text-primary opacity-100",
                  )}
                  aria-hidden="true"
                />
                Selected & Sort
                <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary/15 px-1.5 text-[10px] font-bold text-primary tabular-nums">
                  {selectedTechnologies.length}
                </span>
              </button>
            </div>
          ) : null}
        </div>
      )}

      <div
        className={cn(
          "grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)]",
          sortMode
            ? "grid-cols-1"
            : "grid-cols-1 md:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)]",
        )}
      >
        {sortMode ? null : (
          <TechStackCategoryList
            activeCategoryKey={activeCategoryKey}
            categories={categories}
            onCategoryChange={onCategoryChange}
            selectedKeys={selectedKeys}
          />
        )}

        <div className="flex min-h-0 min-w-0 flex-col overflow-hidden">
          {sortMode ? (
            <TechStackSortSection
              groupedSelected={groupedSelected}
              onRemoveTechnology={onRemoveTechnology}
              onReorderTechnologies={onReorderTechnologies}
              onTechnologyYearsChange={onTechnologyYearsChange}
              selectedTechnologies={selectedTechnologies}
            />
          ) : (
            <div className="grid min-h-0 flex-1 auto-rows-min grid-cols-1 content-start gap-4 overflow-y-auto px-5 py-4 pb-6 sm:grid-cols-2 lg:grid-cols-4">
              <TechStackGrid
                emptyText={emptyText}
                emptyTitle={emptyTitle}
                onToggleTechnology={onToggleTechnology}
                selectedKeys={selectedKeys}
                technologies={technologies}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
