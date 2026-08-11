import type { ProductContentImageUploadResult } from "../product-content-image-command";
import {
  ProductContentEditor,
  type ProductContentImageAsset,
} from "./ProductContentEditor";

type ProductEditContentEditorSectionProps = {
  content: string;
  imageAssets: readonly ProductContentImageAsset[];
  onContentChange: (value: string) => void;
  onImageDelete: (assetKey: string) => Promise<void>;
  onImageUpload: (file: File) => Promise<ProductContentImageUploadResult>;
};

export function ProductEditContentEditorSection({
  content,
  imageAssets,
  onContentChange,
  onImageDelete,
  onImageUpload,
}: ProductEditContentEditorSectionProps) {
  return (
    <section className="flex flex-col gap-2 border-t border-white/[0.06] pt-6">
      <h2 className="text-sm font-semibold text-white">Content</h2>
      <ProductContentEditor
        imageAssets={imageAssets}
        value={content}
        onChange={onContentChange}
        onImageDelete={onImageDelete}
        onImageUpload={onImageUpload}
      />
    </section>
  );
}
