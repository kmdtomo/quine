import { CheckIcon } from "lucide-react";

import { CompactEditorHeader } from "@/components/app/CompactEditorHeader";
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
    <CompactEditorHeader
      onBack={onBack}
      actions={
        <>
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
        </>
      }
    />
  );
}
