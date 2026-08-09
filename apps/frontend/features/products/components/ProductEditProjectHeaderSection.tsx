import type { ChangeEvent } from "react";
import { UploadIcon, XIcon } from "lucide-react";

type ProductEditProjectHeaderSectionProps = {
  logo: string | undefined;
  name: string;
  onLogoChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onLogoRemove: () => void;
  onNameChange: (value: string) => void;
  onTaglineChange: (value: string) => void;
  tagline: string;
};

export function ProductEditProjectHeaderSection({
  logo,
  name,
  onLogoChange,
  onLogoRemove,
  onNameChange,
  onTaglineChange,
  tagline,
}: ProductEditProjectHeaderSectionProps) {
  return (
    <div className="flex items-start gap-6 max-sm:flex-col">
      <div className="relative size-28 shrink-0">
        <label className="relative block size-28 cursor-pointer overflow-hidden rounded-[14px] bg-[#2A2A2A] p-px transition hover:bg-[linear-gradient(135deg,#11998E_0%,#07DE81_100%)]">
          <input type="file" accept="image/*" hidden onChange={onLogoChange} />
          <span className="flex size-full flex-col items-center justify-center gap-1.5 rounded-[13px] bg-[#0D0D0D] text-[#7A7A7A]">
            {logo ? (
              <img src={logo} alt="" className="size-full rounded-[13px] object-cover" />
            ) : (
              <>
                <UploadIcon className="size-7" aria-hidden="true" />
                <span className="text-[11px]">Upload Logo</span>
              </>
            )}
          </span>
        </label>
        {logo ? (
          <button
            type="button"
            aria-label="Remove logo"
            className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full border border-white/10 bg-[#171717] text-[#A0A0A0] shadow hover:text-white"
            onClick={onLogoRemove}
          >
            <XIcon className="size-3.5" />
          </button>
        ) : null}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <label className="block">
          <span className="sr-only">Project Title</span>
          <input
            type="text"
            className="w-full border-b border-transparent bg-transparent px-0 py-2 text-[32px] leading-tight font-bold text-white outline-none transition-colors placeholder:text-[#7A7A7A] hover:border-white/10 focus:border-[#07DE81]"
            placeholder="Project Title"
            maxLength={80}
            required
            value={name}
            onChange={(event) => onNameChange(event.currentTarget.value)}
          />
        </label>
        <label className="block">
          <span className="sr-only">Product tagline</span>
          <input
            type="text"
            className="w-full border-b border-transparent bg-transparent px-0 py-2 text-base text-[#B8B8B8] outline-none transition-colors placeholder:text-[#666666] hover:border-white/10 focus:border-[#07DE81]"
            placeholder="catchphrase"
            maxLength={140}
            required
            value={tagline}
            onChange={(event) => onTaglineChange(event.currentTarget.value)}
          />
        </label>
      </div>
    </div>
  );
}
