"use client";

import { Grid2X2Icon } from "lucide-react";

import type {
  CanonicalTechnology,
  TechnologyKey,
} from "@data/tech-stack";

import { DropdownSelect } from "@/components/controls/DropdownSelect";
import {
  FilterActionButton,
  FilterChip,
  FilterChipList,
  FilterClearButton,
  FilterSearchInput,
  ListFilterControls,
  ListFilterRow,
} from "@/components/controls/ListFilterControls";
import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";

const PRODUCT_TYPE_FILTERS = [
  { label: "All types", value: "all" },
  { label: "Personal", value: "personal" },
  { label: "Work", value: "work" },
  { label: "Open Source", value: "open_source" },
];

type ProductListFilterSectionProps = {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onOpenTechnologyDialog: () => void;
  onProjectTypeChange: (projectType: string) => void;
  onRemoveTechnology: (technologyKey: TechnologyKey) => void;
  onSearchChange: (search: string) => void;
  projectType: string;
  search: string;
  searchShortcutEnabled: boolean;
  selectedTechnologies: readonly CanonicalTechnology[];
};

export function ProductListFilterSection({
  hasActiveFilters,
  onClearFilters,
  onOpenTechnologyDialog,
  onProjectTypeChange,
  onRemoveTechnology,
  onSearchChange,
  projectType,
  search,
  searchShortcutEnabled,
  selectedTechnologies,
}: ProductListFilterSectionProps) {
  return (
    <ListFilterControls>
      <ListFilterRow>
        <FilterSearchInput
          ariaLabel="Search products"
          placeholder="Search products"
          shortcut
          shortcutEnabled={searchShortcutEnabled}
          value={search}
          onValueChange={onSearchChange}
        />

        <DropdownSelect
          appearance="filter"
          ariaLabel="Project type"
          className="w-44 max-[520px]:w-full"
          contentClassName="min-w-44"
          options={PRODUCT_TYPE_FILTERS}
          value={projectType}
          onValueChange={onProjectTypeChange}
        />

        <FilterActionButton
          count={selectedTechnologies.length}
          icon={
            <Grid2X2Icon
              className="size-3.5 text-[#D0D0D0]"
              aria-hidden="true"
            />
          }
          onClick={onOpenTechnologyDialog}
        >
          Stacks
        </FilterActionButton>

        {hasActiveFilters ? (
          <FilterClearButton onClick={onClearFilters} />
        ) : null}
      </ListFilterRow>

      {selectedTechnologies.length > 0 ? (
        <FilterChipList>
          {selectedTechnologies.map((technology) => (
            <FilterChip
              key={technology.key}
              ariaLabel={`Remove ${technology.name}`}
              icon={
                <TechnologyLogo
                  name={technology.name}
                  className="size-4 rounded-[3px] border-0"
                  fallbackClassName="text-[8px]"
                  imageClassName="size-[78%]"
                />
              }
              onRemove={() => onRemoveTechnology(technology.key)}
            >
              {technology.name}
            </FilterChip>
          ))}
        </FilterChipList>
      ) : null}
    </ListFilterControls>
  );
}
