"use client";

import { useMemo } from "react";

import { api } from "@convex/_generated/api";
import { usePreloadedQuery, type Preloaded } from "convex/react";

import { AppHeader } from "@/components/app/AppHeader";

import { ProductDetailDevelopersSection } from "./ProductDetailDevelopersSection";
import { ProductDetailProjectSection } from "./ProductDetailProjectSection";
import { ProductTechPanelSection } from "./ProductTechPanelSection";
import type { ProductTechnology } from "./product-ui";

type ProductDetailContentProps = {
  preloadedProduct: Preloaded<typeof api.products.getBySlug>;
};

export function ProductDetailContent({
  preloadedProduct,
}: ProductDetailContentProps) {
  const product = usePreloadedQuery(preloadedProduct);
  const groupedTechnologies = useMemo(
    () => groupTechnologies(product?.technologies ?? []),
    [product?.technologies],
  );

  if (!product) {
    return (
      <div className="min-h-svh bg-[#1A1A1A] text-white">
        <AppHeader />
        <main className="grid min-h-svh place-items-center px-6 text-center">
          <div>
            <p className="text-sm font-semibold tracking-[0.14em] text-primary uppercase">
              Quine
            </p>
            <h1 className="mt-3 text-2xl font-semibold">Product not found</h1>
          </div>
        </main>
      </div>
    );
  }

  const authorId = product.author?._id;
  const creatorRoles =
    authorId === undefined
      ? []
      : (product.developers.find(
          (developer) => developer.developerId === authorId,
        )?.roles ?? []);

  return (
    <div className="min-h-svh bg-[#1A1A1A] text-white">
      <AppHeader />

      <main className="min-h-svh pt-[92px] pb-12">
        <div className="mx-auto w-full max-w-[1280px] px-4">
          <div className="grid grid-cols-[minmax(0,1fr)_320px] items-start gap-8 max-lg:grid-cols-1">
            <ProductDetailProjectSection
              content={product.content}
              editHref={
                product.viewerCanEdit
                  ? `/products/${product._id}/edit`
                  : undefined
              }
              githubUrl={product.githubUrl}
              logo={product.logo}
              name={product.name}
              productUrl={product.productUrl}
              projectType={product.projectType}
              roles={creatorRoles}
              screenshots={product.screenshots}
              tagline={product.tagline}
              teamSize={product.teamSize}
            />

            <div className="min-w-0 space-y-5">
              <ProductTechPanelSection
                className="static max-h-none"
                groups={groupedTechnologies}
              />
              <ProductDetailDevelopersSection
                author={product.author}
                developers={product.developers}
                productId={product._id}
                productName={product.name}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function groupTechnologies(technologies: ProductTechnology[]) {
  const categoryNames = Array.from(
    new Set(
      technologies.map(
        (technology) => technology.categoryName ?? "Other",
      ),
    ),
  );

  return categoryNames.map((categoryName) => ({
    categoryName,
    technologies: technologies
      .filter(
        (technology) =>
          (technology.categoryName ?? "Other") === categoryName,
      )
      .map((technology) => ({
        categoryName,
        key: technology.technologyKey,
        name: technology.name,
      })),
  }));
}
