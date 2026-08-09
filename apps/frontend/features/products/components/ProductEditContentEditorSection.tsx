import { ProductContentEditor } from "./ProductContentEditor";

type ProductEditContentEditorSectionProps = {
  content: string;
  onContentChange: (value: string) => void;
};

export function ProductEditContentEditorSection({
  content,
  onContentChange,
}: ProductEditContentEditorSectionProps) {
  return (
    <section className="flex flex-col gap-2 border-t border-white/[0.06] pt-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-white">Content</h2>
          <p className="mt-1 text-xs text-[#777777]">
            Select text to format it. Hover a block to add, move, or transform it.
          </p>
        </div>
        <span className="shrink-0 text-[11px] text-[#666666]">Markdown compatible</span>
      </div>
      <ProductContentEditor value={content} onChange={onContentChange} />
    </section>
  );
}
