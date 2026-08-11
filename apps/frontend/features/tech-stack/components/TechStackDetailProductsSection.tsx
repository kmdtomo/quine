import {
  ProductCard,
  type ProductCardAuthor,
  type ProductCardProduct,
} from "@/features/products/components/ProductCard";
import { getProductHref } from "@/features/products/components/product-ui";

type TechStackDetailProduct = ProductCardProduct & {
  _id: string;
  author: ProductCardAuthor & { username: string };
  slug: string;
};

type TechStackDetailProductsSectionProps = {
  isTruncated: boolean;
  products: TechStackDetailProduct[];
};

export function TechStackDetailProductsSection({
  isTruncated,
  products,
}: TechStackDetailProductsSectionProps) {
  if (products.length === 0) {
    return (
      <section className="grid min-h-64 place-items-center text-center">
        <div>
          <h2 className="text-lg font-bold text-white/70">
            {isTruncated
              ? "No products in the loaded results"
              : "No public products yet"}
          </h2>
          <p className="mt-2 text-sm text-white/35">
            {isTruncated
              ? "読み込み範囲の外に、条件に一致するプロダクトがある可能性があります。"
              : "この技術を使ったプロダクトがここに表示されます。"}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="grid grid-cols-2 gap-4 max-[960px]:grid-cols-1">
      {products.map((product) => (
        <ProductCard
          key={product._id}
          author={product.author}
          href={getProductHref(product.author.username, product.slug)}
          product={product}
        />
      ))}
      {isTruncated ? (
        <p className="col-span-full py-2 text-center text-xs text-white/35">
          条件に一致する一部のプロダクトは表示されていない可能性があります。
        </p>
      ) : null}
    </section>
  );
}
