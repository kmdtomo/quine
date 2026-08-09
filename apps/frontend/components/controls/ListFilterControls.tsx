"use client";

import { useId, useRef, type ReactNode } from "react";
import { SearchIcon, XIcon } from "lucide-react";

import { useKeyboardShortcut } from "@/hooks/useKeyboardShortcut";
import { cn } from "@/lib/utils";

type ListFilterControlsProps = {
  children: ReactNode;
  className?: string;
};

type ListFilterRowProps = {
  children: ReactNode;
  className?: string;
};

type FilterSearchInputProps = {
  ariaLabel: string;
  className?: string;
  clearAriaLabel?: string;
  inputClassName?: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  shortcut?: boolean;
  shortcutEnabled?: boolean;
  shortcutLabel?: string;
  value: string;
};

type FilterActionButtonProps = {
  children: ReactNode;
  className?: string;
  count?: number;
  icon?: ReactNode;
  onClick: () => void;
};

type FilterClearButtonProps = {
  className?: string;
  onClick: () => void;
};

type FilterChipListProps = {
  children: ReactNode;
  className?: string;
};

type FilterChipProps = {
  ariaLabel: string;
  children: ReactNode;
  className?: string;
  icon?: ReactNode;
  onRemove: () => void;
};

export function ListFilterControls({
  children,
  className,
}: ListFilterControlsProps) {
  return (
    <section className={cn("mb-5 flex flex-col gap-2", className)}>
      {children}
    </section>
  );
}

export function ListFilterRow({ children, className }: ListFilterRowProps) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {children}
    </div>
  );
}

export function FilterSearchInput({
  ariaLabel,
  className,
  clearAriaLabel = "Clear search",
  inputClassName,
  onValueChange,
  placeholder,
  shortcut = false,
  shortcutEnabled = true,
  shortcutLabel = "⌘ K",
  value,
}: FilterSearchInputProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);

  useKeyboardShortcut({
    enabled: shortcut && shortcutEnabled,
    key: "k",
    metaOrControl: true,
    onTrigger: () => {
      inputRef.current?.focus();
      inputRef.current?.select();
    },
  });
  useKeyboardShortcut({
    enabled: shortcut && shortcutEnabled,
    key: "Escape",
    onTrigger: () => {
      if (document.activeElement === inputRef.current) {
        inputRef.current?.blur();
      }
    },
    preventDefault: false,
  });

  return (
    <div className={cn("group relative min-w-64 flex-1", className)}>
      <label className="sr-only" htmlFor={inputId}>
        {ariaLabel}
      </label>
      <SearchIcon
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#999] transition group-focus-within:text-primary"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id={inputId}
        type="text"
        className={cn(
          "h-10 w-full rounded-lg border border-[#3A3A3A] bg-black/30 pl-10 text-sm text-white outline-none transition placeholder:text-[#999] focus:border-primary/40 focus:bg-black/45 focus:ring-3 focus:ring-primary/10",
          shortcut ? "pr-20" : "pr-10",
          inputClassName,
        )}
        autoComplete="off"
        placeholder={placeholder}
        spellCheck={false}
        value={value}
        onChange={(event) => onValueChange(event.currentTarget.value)}
      />
      {value.length > 0 ? (
        <button
          type="button"
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-[#999] transition hover:bg-white/[0.08] hover:text-white"
          aria-label={clearAriaLabel}
          onClick={() => {
            onValueChange("");
            inputRef.current?.focus();
          }}
        >
          <XIcon className="size-3" aria-hidden="true" />
        </button>
      ) : shortcut ? (
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded-md border border-white/[0.08] bg-white/[0.05] px-2 py-1 font-mono text-[10px] text-[#999] transition group-focus-within:opacity-0">
          {shortcutLabel}
        </span>
      ) : null}
    </div>
  );
}

export function FilterActionButton({
  children,
  className,
  count = 0,
  icon,
  onClick,
}: FilterActionButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#3A3A3A] bg-black/30 px-3.5 text-[13px] text-[#E0E0E0] transition hover:border-primary/40 hover:bg-black/45 max-[520px]:flex-1 max-[520px]:justify-center",
        className,
      )}
      onClick={onClick}
    >
      {icon}
      <span>{children}</span>
      {count > 0 ? (
        <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-[#0D0D0D] tabular-nums">
          {count}
        </span>
      ) : null}
    </button>
  );
}

export function FilterClearButton({
  className,
  onClick,
}: FilterClearButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "h-10 shrink-0 rounded-lg px-3 text-[13px] text-[#999] transition hover:bg-white/[0.04] hover:text-white",
        className,
      )}
      onClick={onClick}
    >
      Clear
    </button>
  );
}

export function FilterChipList({
  children,
  className,
}: FilterChipListProps) {
  return (
    <div
      className={cn(
        "flex flex-nowrap gap-1.5 overflow-x-auto overflow-y-hidden pb-0.5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function FilterChip({
  ariaLabel,
  children,
  className,
  icon,
  onRemove,
}: FilterChipProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#3A3A3A] bg-[#272727] py-1 pr-2 pl-1.5 text-xs leading-none text-white transition hover:border-primary hover:bg-[#323232]",
        className,
      )}
      aria-label={ariaLabel}
      onClick={onRemove}
    >
      {icon}
      <span className="font-medium">{children}</span>
      <XIcon className="size-3 text-[#999]" aria-hidden="true" />
    </button>
  );
}
