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

type RoleOption = {
  label: string;
  value: string;
};

type UsersFilterSectionProps = {
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onOpenTechnologyDialog: () => void;
  onRemoveTechnology: (technologyKey: TechnologyKey) => void;
  onRoleChange: (role: string) => void;
  onSearchChange: (search: string) => void;
  role: string;
  roleOptions: readonly RoleOption[];
  search: string;
  searchShortcutEnabled: boolean;
  selectedTechnologies: readonly CanonicalTechnology[];
};

export function UsersFilterSection({
  hasActiveFilters,
  onClearFilters,
  onOpenTechnologyDialog,
  onRemoveTechnology,
  onRoleChange,
  onSearchChange,
  role,
  roleOptions,
  search,
  searchShortcutEnabled,
  selectedTechnologies,
}: UsersFilterSectionProps) {
  return (
    <ListFilterControls>
      <ListFilterRow>
        <FilterSearchInput
          ariaLabel="Search engineers"
          placeholder="Search engineers"
          shortcut
          shortcutEnabled={searchShortcutEnabled}
          value={search}
          onValueChange={onSearchChange}
        />

        <DropdownSelect
          appearance="filter"
          ariaLabel="Role"
          className="w-48 max-[520px]:w-full"
          contentClassName="min-w-48"
          options={roleOptions}
          value={role}
          onValueChange={onRoleChange}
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
