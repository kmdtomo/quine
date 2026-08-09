"use client";

import type { MouseEvent } from "react";
import { useMemo, useState } from "react";
import Link from "next/link";
import { SearchIcon } from "lucide-react";

import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "@convex/_generated/api";
import { usePreloadedQuery, type Preloaded } from "convex/react";

import { getTechnologyByKey, type TechnologyKey } from "@data/tech-stack";

import { AppHeader } from "@/components/app/AppHeader";
import { AppPageHero } from "@/components/app/AppPageHero";
import { TechnologyFilterDialog } from "@/components/controls/TechnologyFilterDialog";

import { ProductListFilterSection } from "./ProductListFilterSection";
import { ProductSigninDialog } from "./ProductSigninDialog";
import {
  AuthorLink,
  getCompactProjectTypeLabel,
  getProductHref,
  getProjectTypeLabel,
  ProductLogoMark,
  ProductTechBadges,
  ProductTypeIcon,
  type ProductProjectType,
  type ProductTechnology,
} from "./product-ui";

type ProductListContentProps = {
  preloadedProducts: Preloaded<typeof api.products.listPublic>;
};

type ProductListProduct = {
  _id: string;
  author: {
    company: string | undefined;
    image: string | undefined;
    name: string | undefined;
    username: string | undefined;
  };
  content: string;
  logo: string | undefined;
  name: string;
  projectType: ProductProjectType;
  slug: string;
  tagline: string;
  technologies: ProductTechnology[];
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
          description="Explore products through the technologies, engineers, and context behind them."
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
                <Link
                  key={product._id}
                  href={productHref}
                  className="group rounded-[16px] border border-[#3A3A3A] bg-[#272727] p-5 shadow-[0_1px_3px_rgba(0,0,0,0.3),0_1px_2px_rgba(0,0,0,0.2)] transition hover:border-primary/60"
                  onClick={(event) =>
                    handleProductNavigation(event, productHref)
                  }
                >
                  <header className="mb-4 flex items-start gap-3">
                    <ProductLogoMark logo={product.logo} name={product.name} />
                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex min-w-0 items-baseline gap-2">
                            <h2 className="truncate text-base font-bold text-white">
                              {product.name}
                            </h2>
                            <span className="text-white/25">·</span>
                            <span className="shrink-0 text-xs text-white/50">
                              {getCompactProjectTypeLabel(product.projectType)}
                            </span>
                          </div>
                          <p className="mt-1 flex items-center gap-2 text-xs text-white/40 before:block before:h-0.5 before:w-4 before:bg-white/30">
                            {product.tagline}
                          </p>
                        </div>
                        <ProductTechBadges technologies={product.technologies} />
                      </div>
                    </div>
                  </header>

                  <p className="mb-5 line-clamp-2 min-h-10 text-xs leading-5 text-[#999]">
                    {product.content || "No description yet."}
                  </p>

                  <div className="flex items-center justify-between gap-3 border-t border-[#3A3A3A] pt-4">
                    <AuthorLink
                      company={product.author.company}
                      image={product.author.image}
                      name={product.author.name}
                      username={product.author.username}
                    />
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white/45">
                      <ProductTypeIcon
                        className="size-3.5"
                        projectType={product.projectType}
                      />
                      {getProjectTypeLabel(product.projectType)}
                    </span>
                  </div>
                </Link>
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
              Try removing a stack or broadening your search.
            </p>
          </section>
        )}
      </main>

      {techModalOpen ? (
        <TechnologyFilterDialog
          description="Select every technology that a product must use."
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
