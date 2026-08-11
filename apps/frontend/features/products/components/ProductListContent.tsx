"use client";

import type { MouseEvent } from "react";
import { useMemo, useState } from "react";
import { SearchIcon } from "lucide-react";

import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@convex/_generated/api";
import { usePreloadedQuery, type Preloaded } from "convex/react";

import { getTechnologyByKey, type TechnologyKey } from "@data/tech-stack";

import { AppHeader } from "@/components/app/AppHeader";
import { AppPageHero } from "@/components/app/AppPageHero";
import { TechnologyFilterDialog } from "@/components/controls/TechnologyFilterDialog";

import { ProductListFilterSection } from "./ProductListFilterSection";
import {
  ProductCard,
  type ProductCardAuthor,
  type ProductCardProduct,
} from "./ProductCard";
import { ProductSigninDialog } from "./ProductSigninDialog";
import { getProductHref, type ProductTechnology } from "./product-ui";

type ProductListContentProps = {
  preloadedProducts: Preloaded<typeof api.products.listPublic>;
};

type ProductListProduct = ProductCardProduct & {
  _id: string;
  author: ProductCardAuthor;
  slug: string;
};

export function ProductListContent({
  preloadedProducts,
}: ProductListContentProps) {
  const { isAuthenticated, isLoading } = useConvexAuth();
  const products = usePreloadedQuery(preloadedProducts);
  const [search, setSearch] = useState("");
  const [projectTypeFilter, setProjectTypeFilter] = useState("all");
  const [selectedTechKeys, setSelectedTechKeys] = useState<TechnologyKey[]>([]);
  const [techModalOpen, setTechModalOpen] = useState(false);
  const [signinProductHref, setSigninProductHref] = useState<string | null>(
    null,
  );

  const filteredProducts = useMemo<ProductListProduct[]>(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return products.filter((product: ProductListProduct) => {
      const matchesSearch =
        normalizedSearch.length === 0 ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.tagline.toLowerCase().includes(normalizedSearch) ||
        product.content.toLowerCase().includes(normalizedSearch) ||
        (product.author.name ?? "").toLowerCase().includes(normalizedSearch) ||
        (product.author.company ?? "").toLowerCase().includes(normalizedSearch);
      const matchesType =
        projectTypeFilter === "all" ||
        product.projectType === projectTypeFilter;
      const matchesTech =
        selectedTechKeys.length === 0 ||
        selectedTechKeys.every((selectedKey) =>
          product.technologies.some(
            (technology: ProductTechnology) =>
              technology.technologyKey === selectedKey,
          ),
        );

      return matchesSearch && matchesType && matchesTech;
    });
  }, [products, projectTypeFilter, search, selectedTechKeys]);

  const selectedTechnologies = selectedTechKeys.flatMap((technologyKey) => {
    const technology = getTechnologyByKey(technologyKey);
    return technology ? [technology] : [];
  });
  const hasActiveFilters =
    search.trim().length > 0 ||
    projectTypeFilter !== "all" ||
    selectedTechKeys.length > 0;

  function clearFilters() {
    setSearch("");
    setProjectTypeFilter("all");
    setSelectedTechKeys([]);
  }

  function removeSelectedTech(technologyKey: TechnologyKey) {
    setSelectedTechKeys((current) =>
      current.filter((currentKey) => currentKey !== technologyKey),
    );
  }

  function handleProductNavigation(
    event: MouseEvent<HTMLAnchorElement>,
    productHref: string,
  ) {
    if (
      event.target instanceof Element &&
      event.target.closest("a") !== event.currentTarget
    ) {
      return;
    }

    if (isAuthenticated) {
      return;
    }

    event.preventDefault();
    if (!isLoading) {
      setSigninProductHref(productHref);
    }
  }

  return (
    <div className="min-h-svh bg-[#1A1A1A] text-white">
      <AppHeader />

      <main className="relative mx-auto flex min-h-svh w-full max-w-7xl flex-col px-6 pt-[68px] pb-10">
        <AppPageHero
          description="使われている技術、開発したエンジニア、背景からプロダクトを探せます。"
          eyebrow="Products"
          title="Discover products by stack"
        />

        <ProductListFilterSection
          hasActiveFilters={hasActiveFilters}
          projectType={projectTypeFilter}
          search={search}
          searchShortcutEnabled={!techModalOpen}
          selectedTechnologies={selectedTechnologies}
          onClearFilters={clearFilters}
          onOpenTechnologyDialog={() => setTechModalOpen(true)}
          onProjectTypeChange={setProjectTypeFilter}
          onRemoveTechnology={removeSelectedTech}
          onSearchChange={setSearch}
        />

        {filteredProducts.length > 0 ? (
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredProducts.map((product) => {
              const productHref = getProductHref(
                product.author.username,
                product.slug,
              );

              return (
                <ProductCard
                  key={product._id}
                  author={product.author}
                  href={productHref}
                  product={product}
                  onClick={(event) =>
                    handleProductNavigation(event, productHref)
                  }
                />
              );
            })}
          </section>
        ) : (
          <section className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center text-[#999]">
            <SearchIcon
              className="size-10 opacity-60"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <h2 className="text-base font-bold text-white">
              No products match your filters
            </h2>
            <p className="text-xs text-[#999]">
              スタックを外すか、検索条件を広げてください。
            </p>
          </section>
        )}
      </main>

      {techModalOpen ? (
        <TechnologyFilterDialog
          description="選択したすべての技術を使用しているプロダクトに絞り込みます。"
          selectedTechnologyKeys={selectedTechKeys}
          title="Filter products by tech stack"
          onApply={setSelectedTechKeys}
          onClose={() => setTechModalOpen(false)}
        />
      ) : null}

      <ProductSigninDialog
        open={signinProductHref !== null}
        redirectTo={signinProductHref ?? "/products"}
        onOpenChange={(open) => {
          if (!open) {
            setSigninProductHref(null);
          }
        }}
      />
    </div>
  );
}
