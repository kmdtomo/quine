import type { ReactNode } from "react";
import Link from "next/link";
import {
  BriefcaseBusinessIcon,
  LinkIcon,
  PencilIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react";

import { FieldGroup, GithubIcon } from "./ProductEditPrimitives";
import { ProductContentEditor } from "./ProductContentEditor";
import type { ProductContentImageAsset } from "./ProductContentEditor";
import {
  getProjectTypeLabel,
  getTeamSizeLabel,
  ProductLogoMark,
} from "./product-ui";

type ProductDetailProjectSectionProps = {
  content: string;
  contentImageAssets: readonly ProductContentImageAsset[];
  editHref: string | undefined;
  githubUrl: string | undefined;
  logo: string | undefined;
  name: string;
  productUrl: string | undefined;
  projectType: string;
  roles: string[];
  screenshots: string[];
  tagline: string;
  teamSize: string | undefined;
};

const detailValueClass =
  "flex h-10 min-w-0 items-center gap-2.5 rounded-[8px] border border-[#2A2A2A] bg-[#0D0D0D] px-3 text-[13px] text-[#E0E0E0]";

export function ProductDetailProjectSection({
  content,
  contentImageAssets,
  editHref,
  githubUrl,
  logo,
  name,
  productUrl,
  projectType,
  roles,
  screenshots,
  tagline,
  teamSize,
}: ProductDetailProjectSectionProps) {
  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-[8px] border border-white/[0.04] bg-[#212121] p-5">
      <div className="flex items-start gap-6 max-sm:flex-col">
        <div className="size-28 shrink-0 rounded-[14px] bg-[#2A2A2A] p-px">
          <ProductLogoMark
            className="size-full rounded-[13px] bg-[#0D0D0D] text-3xl"
            logo={logo}
            name={name}
          />
        </div>

        <div className="flex min-w-0 flex-1 items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="py-2 text-[32px] leading-tight font-bold text-white">
              {name}
            </h1>
            <p className="py-2 text-base leading-6 text-[#B8B8B8]">
              {tagline}
            </p>
          </div>
          {editHref ? (
            <Link
              href={editHref}
              className="mt-2 inline-flex h-9 shrink-0 items-center gap-2 rounded-[8px] border border-[#2A2A2A] bg-[#191918] px-3 text-[12px] font-bold text-white transition hover:border-white hover:bg-white hover:text-[#0A0A0A]"
            >
              <PencilIcon className="size-3.5" aria-hidden="true" />
              Edit
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 max-md:grid-cols-1">
        <ProductDetailValue
          icon={<TagIcon className="size-4" aria-hidden="true" />}
          label="Project Type"
          value={getProjectTypeLabel(projectType)}
        />
        <ProductDetailValue
          icon={<UsersIcon className="size-4" aria-hidden="true" />}
          label="Team Size"
          value={getTeamSizeLabel(teamSize)}
        />
        <ProductDetailValue
          icon={
            <BriefcaseBusinessIcon className="size-4" aria-hidden="true" />
          }
          label="Role"
          value={roles.length > 0 ? roles.join(", ") : "Role not set"}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
        <ProductDetailUrl
          href={productUrl}
          icon={<LinkIcon className="size-5" aria-hidden="true" />}
          label="Product URL"
        />
        <ProductDetailUrl
          href={githubUrl}
          icon={<GithubIcon className="size-5" />}
          label="GitHub URL"
        />
      </div>

      <section className="flex flex-col gap-2 border-t border-white/[0.06] pt-6">
        <h2 className="text-sm font-semibold text-white">Content</h2>
        <ProductContentEditor
          readOnly
          imageAssets={contentImageAssets}
          value={content}
        />
      </section>

      {screenshots.length > 0 ? (
        <section className="flex flex-col gap-3 border-t border-white/[0.06] pt-6">
          <h2 className="text-sm font-semibold text-white">Screenshots</h2>
          <div className="grid grid-cols-2 gap-3 max-md:grid-cols-1">
            {screenshots.map((screenshot, index) => (
              <div
                key={`${screenshot}-${index}`}
                className="aspect-video overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#111111]"
              >
                <img
                  src={screenshot}
                  alt={`${name} screenshot ${index + 1}`}
                  className="size-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}

function ProductDetailValue({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <FieldGroup label={label}>
      <div className={detailValueClass}>
        <span className="grid size-4 shrink-0 place-items-center text-[#D0D0D0]">
          {icon}
        </span>
        <span className="truncate">{value}</span>
      </div>
    </FieldGroup>
  );
}

function ProductDetailUrl({
  href,
  icon,
  label,
}: {
  href: string | undefined;
  icon: ReactNode;
  label: string;
}) {
  const content = (
    <>
      <span className="grid size-5 shrink-0 place-items-center text-[#8A8A8A]">
        {icon}
      </span>
      <span className={href ? "truncate text-white" : "truncate text-[#666666]"}>
        {href ?? "Not set"}
      </span>
    </>
  );

  return (
    <FieldGroup label={label}>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="flex min-w-0 items-center gap-2.5 border-b border-white/10 py-2.5 text-sm transition-colors hover:border-white/25"
        >
          {content}
        </a>
      ) : (
        <div className="flex min-w-0 items-center gap-2.5 border-b border-white/10 py-2.5 text-sm">
          {content}
        </div>
      )}
    </FieldGroup>
  );
}
