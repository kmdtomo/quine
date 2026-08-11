import { ProductCard } from "@/features/products/components/ProductCard";

import { getProductHref } from "../profile-links";
import type { ProfileProduct } from "../profile-types";
import { EmptyState } from "./profile-ui";

export function ProfileProductsSection({
  onCreate,
  products,
  username,
}: {
  onCreate?: () => void;
  products: ProfileProduct[];
  username: string | undefined;
}) {
  return (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[16px] border border-[#3A3A3A] bg-[#272727] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] max-[1024px]:p-3">
      <div className="mb-4 flex shrink-0 items-center gap-5">
        <span className="relative py-1 text-sm font-bold text-white after:absolute after:bottom-0 after:left-1/2 after:h-0.5 after:w-3/5 after:-translate-x-1/2 after:rounded-full after:bg-gradient-to-r after:from-primary after:to-[#11998E]">
          Product
        </span>
        <span className="py-1 text-sm font-bold text-white/25">
          Blogs
        </span>
      </div>

      <div className="-m-1 min-h-0 flex-1 space-y-3 overflow-y-auto p-1 pr-3">
        {products.length > 0 ? (
          products.map((product) => (
            <ProductCard
              key={product._id}
              headingLevel={3}
              href={getProductHref(username, product.slug)}
              product={product}
            />
          ))
        ) : (
          <EmptyState
            actionLabel="Create"
            actionLeading={
              <span className="text-base leading-none" aria-hidden="true">
                +
              </span>
            }
            onAction={onCreate}
            title="No products yet"
          />
        )}
      </div>
    </section>
  );
}

export function getProjectSummary(products: ProfileProduct[]) {
  return products.reduce(
    (summary, product) => {
      if (product.projectType === "open_source") {
        summary.openSource += 1;
      } else if (product.projectType === "personal") {
        summary.personal += 1;
      } else {
        summary.work += 1;
      }
      return summary;
    },
    { openSource: 0, personal: 0, work: 0 },
  );
}
