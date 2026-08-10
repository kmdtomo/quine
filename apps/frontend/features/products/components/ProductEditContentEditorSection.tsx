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
      <h2 className="text-sm font-semibold text-white">Content</h2>
      <ProductContentEditor value={content} onChange={onContentChange} />
    </section>
  );
}
