import type { ReactNode } from "react";
import { ArrowLeftIcon } from "lucide-react";

type CompactEditorHeaderProps = {
  actions?: ReactNode;
  backLabel?: string;
  onBack: () => void;
};

export function CompactEditorHeader({
  actions,
  backLabel = "Back",
  onBack,
}: CompactEditorHeaderProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-[60] h-16 border-b border-white/[0.07] bg-[#171717]/95 backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          aria-label={backLabel}
          className="grid size-9 shrink-0 place-items-center rounded-lg text-[#888888] transition hover:bg-white/[0.05] hover:text-white"
          onClick={onBack}
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
        </button>

        {actions ? (
          <div className="flex min-w-0 items-center gap-3">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}
