"use client";

import Image from "next/image";
import { useState } from "react";

import { profileBannerGalleryPaths } from "@data/profile-banner-gallery";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { GlassModal } from "@/components/glass-modal";
import { cn } from "@/lib/utils";

const BANNERS_PER_PAGE = 4;
const BANNER_PAGE_COUNT = Math.ceil(
  profileBannerGalleryPaths.length / BANNERS_PER_PAGE,
);

export function BannerGalleryDialog({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (src: string) => void;
}) {
  const [page, setPage] = useState(0);
  const pageStart = page * BANNERS_PER_PAGE;
  const visibleBanners = profileBannerGalleryPaths.slice(
    pageStart,
    pageStart + BANNERS_PER_PAGE,
  );

  return (
    <GlassModal
      className="max-w-[720px] p-6"
      contentClassName="text-left"
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
      titleId="banner-gallery-modal-title"
    >
      <h3
        className="text-xl font-bold tracking-tight text-white"
        id="banner-gallery-modal-title"
      >
        Choose a banner
      </h3>
      <p className="mt-1.5 text-xs text-white/50">
        用意された画像から選択してください
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {visibleBanners.map((src, index) => (
          <button
            key={src}
            type="button"
            className="relative aspect-video w-full overflow-hidden rounded-xl border-2 border-transparent bg-white/[0.04] transition hover:border-primary hover:shadow-[0_0_0_1px_rgba(7,222,129,0.18),0_6px_16px_rgba(7,222,129,0.18)] focus-visible:border-primary focus-visible:outline-none"
            onClick={() => onSelect(src)}
          >
            <Image
              src={src}
              alt={`Banner option ${pageStart + index + 1}`}
              className="object-cover"
              fill
              sizes="(max-width: 720px) calc((100vw - 84px) / 2), 330px"
            />
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-xs text-white/40">
          {page + 1} / {BANNER_PAGE_COUNT}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white disabled:pointer-events-none disabled:opacity-30"
            aria-label="Previous banner page"
            disabled={page === 0}
            onClick={() => setPage((currentPage) => currentPage - 1)}
          >
            <ChevronLeftIcon className="size-4" />
          </button>
          <div className="flex items-center gap-1.5" aria-label="Banner pages">
            {Array.from({ length: BANNER_PAGE_COUNT }, (_, index) => (
              <button
                key={index}
                type="button"
                className={cn(
                  "size-1.5 rounded-full bg-white/20 transition",
                  page === index && "w-4 bg-primary",
                )}
                aria-label={`Go to banner page ${index + 1}`}
                aria-current={page === index ? "page" : undefined}
                onClick={() => setPage(index)}
              />
            ))}
          </div>
          <button
            type="button"
            className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white disabled:pointer-events-none disabled:opacity-30"
            aria-label="Next banner page"
            disabled={page === BANNER_PAGE_COUNT - 1}
            onClick={() => setPage((currentPage) => currentPage + 1)}
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </div>
      </div>
    </GlassModal>
  );
}
