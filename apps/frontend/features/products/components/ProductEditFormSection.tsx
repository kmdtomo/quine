import type { ChangeEvent, FormEvent } from "react";

import { ProductEditContentEditorSection } from "./ProductEditContentEditorSection";
import { ProductEditProjectHeaderSection } from "./ProductEditProjectHeaderSection";
import { ProductEditProjectInfoSection } from "./ProductEditProjectInfoSection";
import {
  type ProductProjectType,
  type ProductTeamSize,
} from "./product-ui";

type ProductEditFormSectionProps = {
  content: string;
  error: string | null;
  formId: string;
  githubUrl: string;
  logo: string | undefined;
  name: string;
  onContentChange: (value: string) => void;
  onGithubUrlChange: (value: string) => void;
  onLogoChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onLogoRemove: () => void;
  onNameChange: (value: string) => void;
  onProductUrlChange: (value: string) => void;
  onProjectTypeChange: (value: ProductProjectType) => void;
  onRolesChange: (roles: string[]) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onTaglineChange: (value: string) => void;
  onTeamSizeChange: (value: ProductTeamSize) => void;
  productUrl: string;
  projectType: ProductProjectType;
  roles: string[];
  tagline: string;
  teamSize: ProductTeamSize | "";
};

export function ProductEditFormSection({
  content,
  error,
  formId,
  githubUrl,
  logo,
  name,
  onContentChange,
  onGithubUrlChange,
  onLogoChange,
  onLogoRemove,
  onNameChange,
  onProductUrlChange,
  onProjectTypeChange,
  onRolesChange,
  onSubmit,
  onTaglineChange,
  onTeamSizeChange,
  productUrl,
  projectType,
  roles,
  tagline,
  teamSize,
}: ProductEditFormSectionProps) {
  return (
    <form
      id={formId}
      noValidate
      className="flex min-w-0 flex-col gap-5"
      autoComplete="off"
      onSubmit={onSubmit}
    >
      <div className="flex flex-col gap-6 rounded-[8px] border border-white/[0.04] bg-[#212121] p-5">
        <ProductEditProjectHeaderSection
          logo={logo}
          name={name}
          tagline={tagline}
          onLogoChange={onLogoChange}
          onLogoRemove={onLogoRemove}
          onNameChange={onNameChange}
          onTaglineChange={onTaglineChange}
        />
        <ProductEditProjectInfoSection
          githubUrl={githubUrl}
          productUrl={productUrl}
          projectType={projectType}
          roles={roles}
          teamSize={teamSize}
          onGithubUrlChange={onGithubUrlChange}
          onProductUrlChange={onProductUrlChange}
          onProjectTypeChange={onProjectTypeChange}
          onRolesChange={onRolesChange}
          onTeamSizeChange={onTeamSizeChange}
        />

        <ProductEditContentEditorSection
          content={content}
          onContentChange={onContentChange}
        />
      </div>
      {error ? (
        <p className="rounded-[8px] border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm leading-6 text-red-100">
          {error}
        </p>
      ) : null}
    </form>
  );
}
