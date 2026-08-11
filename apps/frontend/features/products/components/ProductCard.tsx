import type { MouseEventHandler } from "react";
import Image from "next/image";
import Link from "next/link";

import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";
import { cn } from "@/lib/utils";

import { stripProductContentTextColorMarkup } from "../product-content-text-colors";
import {
  getProjectTypeLabel,
  normalizeUsername,
  ProductLogoMark,
  type ProductProjectType,
  type ProductTechnology,
} from "./product-ui";

const MAX_VISIBLE_TECHNOLOGIES = 6;

export type ProductCardAuthor = {
  company: string | undefined;
  image: string | undefined;
  name: string | undefined;
  username: string | undefined;
};

export type ProductCardProduct = {
  content: string;
  logo: string | undefined;
  name: string;
  projectType: ProductProjectType;
  tagline: string;
  technologies: ProductTechnology[];
};

export function ProductCard({
  author,
  className,
  headingLevel = 2,
  href,
  onClick,
  product,
}: {
  author?: ProductCardAuthor;
  className?: string;
  headingLevel?: 2 | 3;
  href: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  product: ProductCardProduct;
}) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  const contentPreview = getProductContentPreview(product.content);

  return (
    <Link
      href={href}
      className={cn(
        "block rounded-[8px] border border-[#3A3A3A] bg-[#1E1E1E] p-4 transition-all duration-200 hover:border-transparent hover:[background-clip:padding-box,border-box] hover:[background-image:linear-gradient(#1E1E1E,#1E1E1E),linear-gradient(135deg,#11998E_0%,#07DE81_100%)] hover:[background-origin:border-box] max-[768px]:p-3",
        className,
      )}
      onClick={onClick}
    >
      <header className="mb-3 flex items-start gap-3">
        <ProductLogoMark
          logo={product.logo}
          name={product.name}
          className="max-[1024px]:size-10 max-[768px]:size-9"
        />
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex min-w-0 items-center justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-2">
              <Heading className="truncate text-lg font-bold text-white max-[768px]:text-sm">
                {product.name}
              </Heading>
              <span className="text-lg text-[#999999] max-[768px]:text-sm">
                ·
              </span>
              <span className="shrink-0 text-xs text-[#D0D0D0]">
                {getProjectTypeLabel(product.projectType)}
              </span>
            </div>
            <ProductCardTechBadges technologies={product.technologies} />
          </div>
          <p className="mb-2 flex min-w-0 items-center gap-2 truncate text-xs text-[#999999] before:block before:h-0.5 before:w-4 before:shrink-0 before:bg-[#999999]">
            {product.tagline}
          </p>
        </div>
      </header>

      <p className="line-clamp-2 text-xs leading-[1.6] text-[#D0D0D0]">
        {contentPreview || "説明はまだありません。"}
      </p>

      {author ? <ProductCardAuthorRow author={author} /> : null}
    </Link>
  );
}

function ProductCardTechBadges({
  technologies,
}: {
  technologies: ProductTechnology[];
}) {
  const visibleTechnologies = technologies.slice(0, MAX_VISIBLE_TECHNOLOGIES);
  const hiddenTechnologyCount = Math.max(
    technologies.length - visibleTechnologies.length,
    0,
  );

  if (visibleTechnologies.length === 0) {
    return null;
  }

  return (
    <span className="flex shrink-0 items-center gap-1">
      {visibleTechnologies.map((technology) => (
        <TechnologyLogo
          key={technology.technologyKey}
          alt={technology.name}
          name={technology.name}
          className="size-[22px] rounded-[4px] border-0 bg-transparent max-[768px]:size-5"
          imageClassName="size-full"
          fallbackClassName="text-[9px] text-white"
        />
      ))}
      {hiddenTechnologyCount > 0 ? (
        <span className="ml-0.5 text-xs text-[#999999]">
          +{hiddenTechnologyCount}
        </span>
      ) : null}
    </span>
  );
}

function ProductCardAuthorRow({ author }: { author: ProductCardAuthor }) {
  const authorLabel =
    author.name ?? normalizeUsername(author.username) ?? "Quine user";

  return (
    <div className="mt-3 flex min-w-0 items-center gap-2 border-t border-[#3A3A3A] pt-3 text-xs leading-none">
      <span className="grid size-[22px] shrink-0 place-items-center overflow-hidden rounded-full bg-[#333333] text-[9px] font-bold text-white">
        {author.image ? (
          <Image
            src={author.image}
            alt=""
            width={22}
            height={22}
            className="size-full object-cover"
            unoptimized
          />
        ) : (
          authorLabel.slice(0, 1).toUpperCase()
        )}
      </span>
      <span className="truncate font-medium text-white">{authorLabel}</span>
      <span className="shrink-0 text-[#999999]">·</span>
      <span className="min-w-0 truncate text-[#999999]">
        {author.company ?? "Independent"}
      </span>
    </div>
  );
}

function getProductContentPreview(content: string) {
  return stripProductContentTextColorMarkup(content)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(
      (line) =>
        line.length > 0 &&
        !/^!\[[^\]\n]*\]\(quine-asset:[A-Za-z0-9_-]{1,80}\)$/.test(line),
    )
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
