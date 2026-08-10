"use client";

import type { ReactNode } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export type DropdownSelectOption = {
  disabled?: boolean;
  label: ReactNode;
  value: string;
};

type DropdownSelectProps = {
  appearance?: "default" | "filter";
  ariaLabel: string;
  className?: string;
  contentClassName?: string;
  disabled?: boolean;
  itemClassName?: string;
  leadingIcon?: ReactNode;
  onValueChange: (value: string) => void;
  options: readonly DropdownSelectOption[];
  placeholder?: string;
  triggerClassName?: string;
  value: string;
  valueClassName?: string;
};

export function DropdownSelect({
  appearance = "default",
  ariaLabel,
  className,
  contentClassName,
  disabled = false,
  itemClassName,
  leadingIcon,
  onValueChange,
  options,
  placeholder = "Select",
  triggerClassName,
  value,
  valueClassName,
}: DropdownSelectProps) {
  const selectedOption = options.find((option) => option.value === value);
  const label = selectedOption?.label ?? placeholder;

  return (
    <div className={cn("min-w-0", className)}>
      <Select
        disabled={disabled}
        items={options}
        value={value}
        onValueChange={(nextValue) => {
          if (typeof nextValue === "string") {
            onValueChange(nextValue);
          }
        }}
      >
        <SelectTrigger
          aria-label={ariaLabel}
          className={cn(
            "w-full",
            appearance === "filter" &&
              "rounded-lg border-[#3A3A3A] bg-black/30 px-3.5 text-[13px] text-[#E0E0E0] hover:border-primary/40 data-[size=default]:h-10",
            triggerClassName,
          )}
        >
          {leadingIcon ? (
            <span className="grid size-4 shrink-0 place-items-center" aria-hidden="true">
              {leadingIcon}
            </span>
          ) : null}
          <span className={cn("min-w-0 flex-1 truncate text-left", valueClassName)}>
            {label}
          </span>
        </SelectTrigger>
        <SelectContent
          align="start"
          alignItemWithTrigger={false}
          className={cn(
            "max-h-64 min-w-56 rounded-xl border border-white/10 bg-[#1E1E1E]/95 p-1 text-[#D0D0D0] shadow-[0_8px_24px_rgba(0,0,0,0.4),0_4px_8px_rgba(0,0,0,0.2)] ring-0 backdrop-blur-xl",
            contentClassName,
          )}
          sideOffset={6}
        >
          {options.map((option) => (
            <SelectItem
              key={option.value}
              className={cn(
                "cursor-pointer rounded-lg px-2 py-2 text-xs text-[#D0D0D0] focus:bg-white/[0.06] focus:text-white",
                itemClassName,
              )}
              disabled={option.disabled}
              value={option.value}
            >
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
