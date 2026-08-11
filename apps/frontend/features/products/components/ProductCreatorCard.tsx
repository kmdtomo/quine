import Link from "next/link";

import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";

import { getProfileHref, normalizeUsername } from "./product-ui";

const MAX_VISIBLE_TECHNOLOGIES = 8;

type ProductCreator = {
  company: string | undefined;
  image: string | undefined;
  name: string | undefined;
  technologies: {
    name: string;
    technologyKey: string;
  }[];
  username: string | undefined;
};

export function ProductCreatorCard({
  creator,
}: {
  creator: ProductCreator | null;
}) {
  if (creator === null) {
    return (
      <div className="rounded-[8px] border border-white/[0.04] bg-[#212121] p-3">
        <p className="text-xs text-[#777777]">
          作成者の情報を表示できません
        </p>
      </div>
    );
  }

  const normalizedUsername = normalizeUsername(creator.username);
  const label = creator.name ?? normalizedUsername ?? "Quine user";
  const visibleTechnologies = creator.technologies.slice(
    0,
    MAX_VISIBLE_TECHNOLOGIES,
  );
  const hiddenTechnologyCount = Math.max(
    creator.technologies.length - visibleTechnologies.length,
    0,
  );

  return (
    <Link
      href={getProfileHref(creator.username)}
      aria-label={`${label}のプロフィールを表示`}
      className="block rounded-[8px] border border-white/[0.04] bg-[#212121] p-3 transition-all duration-200 hover:border-transparent hover:[background-clip:padding-box,border-box] hover:[background-image:linear-gradient(#212121,#212121),linear-gradient(135deg,#11998E_0%,#07DE81_100%)] hover:[background-origin:border-box]"
    >
      <div className="mb-2 flex min-w-0 items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-[#333333] text-sm font-bold text-white">
          {creator.image ? (
            <img
              src={creator.image}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            label.slice(0, 1).toUpperCase()
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-base font-bold text-white">
            {label}
          </span>
          <span className="block truncate text-[10px] text-[#D0D0D0]">
            {creator.company ?? "Independent"}
          </span>
        </span>
      </div>

      <div className="flex min-h-8 items-center rounded-[8px] bg-[#191919] px-2 py-1.5">
        {visibleTechnologies.length > 0 ? (
          <div className="flex min-w-0 items-center gap-1">
            {visibleTechnologies.map((technology) => (
              <TechnologyLogo
                key={technology.technologyKey}
                name={technology.name}
                className="size-5 rounded-[4px] border-0 bg-transparent"
                imageClassName="size-full"
                fallbackClassName="text-[9px] text-white"
              />
            ))}
            {hiddenTechnologyCount > 0 ? (
              <span className="ml-1 text-xs text-[#999999]">
                +{hiddenTechnologyCount}
              </span>
            ) : null}
          </div>
        ) : (
          <span className="text-xs text-[#777777]">No stack</span>
        )}
      </div>
    </Link>
  );
}
