import { ArrowLeftIcon, CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

type ProductEditHeaderProps = {
  formId: string;
  isEditing: boolean;
  isPublic: boolean;
  onBack: () => void;
  onPublicChange: (isPublic: boolean) => void;
  saving: boolean;
};

export function ProductEditHeader({
  formId,
  isEditing,
  isPublic,
  onBack,
  onPublicChange,
  saving,
}: ProductEditHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-[60] h-16 border-b border-white/[0.07] bg-[#171717]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            aria-label="Back"
            className="grid size-9 shrink-0 place-items-center rounded-lg text-[#888888] transition hover:bg-white/[0.05] hover:text-white"
            onClick={onBack}
          >
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex h-9 items-center gap-3 px-2 text-xs font-semibold text-[#B8B8B8]">
            <Switch
              checked={isPublic}
              disabled={saving}
              aria-label={`Make product ${isPublic ? "private" : "public"}`}
              onCheckedChange={onPublicChange}
            />
            <span>{isPublic ? "Public" : "Private"}</span>
          </div>

          <Button
            type="submit"
            form={formId}
            disabled={saving}
            className="bg-white text-zinc-950 hover:bg-zinc-100"
          >
            <CheckIcon aria-hidden="true" />
            {saving ? "Saving…" : isEditing ? "Save" : "Create"}
          </Button>
        </div>
      </div>
    </header>
  );
}
