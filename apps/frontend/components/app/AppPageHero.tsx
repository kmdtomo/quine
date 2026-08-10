type AppPageHeroProps = {
  description: string;
  eyebrow: string;
  title: string;
};

export function AppPageHero({
  description,
  eyebrow,
  title,
}: AppPageHeroProps) {
  return (
    <section className="flex shrink-0 pt-6 pb-5">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="inline-flex text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
          {eyebrow}
        </span>
        <div className="mt-0.5 flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="shrink-0 text-[28px] leading-[1.2] font-bold tracking-[-0.015em] text-white max-[520px]:text-[22px]">
            {title}
          </h1>
          <p className="min-w-0 max-w-[620px] text-sm text-[#999]">
            {description}
          </p>
        </div>
      </div>
    </section>
  );
}
