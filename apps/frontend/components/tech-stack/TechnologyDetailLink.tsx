import type { ReactNode } from "react";
import Link from "next/link";

type TechnologyDetailLinkProps = {
  children: ReactNode;
  className?: string;
  technologyKey: string;
};

export function TechnologyDetailLink({
  children,
  className,
  technologyKey,
}: TechnologyDetailLinkProps) {
  return (
    <Link
      href={`/tech-stack/${encodeURIComponent(technologyKey)}`}
      className={className}
    >
      {children}
    </Link>
  );
}
