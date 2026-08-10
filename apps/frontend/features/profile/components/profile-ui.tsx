import type { ReactNode } from "react";

import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { ProductTechnology } from "../profile-types";

export function EmptyState({
  actionLabel,
  actionLeading,
  onAction,
  title,
}: {
  actionLabel?: string;
  actionLeading?: ReactNode;
  onAction?: () => void;
  title: string;
}) {
  return (
    <div className="grid h-full min-h-48 place-items-center text-center">
      <div className="max-w-64">
        <p className="text-sm font-semibold text-white/65">{title}</p>
        {actionLabel && onAction ? (
          <Button
            type="button"
            size="sm"
            className="mx-auto mt-4 h-8 rounded-full bg-white px-3.5 text-xs font-semibold text-[#111] hover:bg-white/90"
            onClick={onAction}
          >
            {actionLeading}
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function ProductLogo({
  logo,
  name,
}: {
  logo: string | undefined;
  name: string;
}) {
  return (
    <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-md bg-[#333] text-sm font-bold text-white">
      {logo ? (
        <img src={logo} alt="" className="size-full object-cover" />
      ) : (
        name[0]
      )}
    </div>
  );
}

export function TechBadges({
  compact = false,
  technologies,
}: {
  compact?: boolean;
  technologies: ProductTechnology[];
}) {
  const visibleTechnologies = technologies.slice(0, compact ? 5 : 4);
  const hiddenCount = Math.max(
    technologies.length - visibleTechnologies.length,
    0,
  );

  if (visibleTechnologies.length === 0) {
    return <span className="text-xs text-white/30">No stack</span>;
  }

  return (
    <div className="flex items-center gap-1">
      {visibleTechnologies.map((technology) => (
        <TechnologyLogo
          key={technology.technologyKey}
          name={technology.name}
          className={cn(
            "rounded border-0 bg-white",
            compact ? "size-5" : "size-[22px]",
          )}
          imageClassName="size-[78%]"
          fallbackClassName="text-[9px]"
        />
      ))}
      {hiddenCount > 0 ? (
        <span className="ml-0.5 text-xs text-white/35">
          +{hiddenCount}
        </span>
      ) : null}
    </div>
  );
}

export function getInitials(value: string) {
  const initials = value
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.slice(0, 1))
    .join("")
    .toUpperCase();
  return initials || "Q";
}
