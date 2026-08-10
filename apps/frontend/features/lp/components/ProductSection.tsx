import Image from "next/image";

import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";

import { PRODUCT_SHOWCASE } from "../data/showcase";
import styles from "../lp.module.css";
import { RevealOnScroll } from "./RevealOnScroll";

const PROJECT_INFO_ICONS = {
  project: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0116 0" />
    </svg>
  ),
  team: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="6" cy="9" r="2.5" />
      <circle cx="18" cy="9" r="2.5" />
      <circle cx="12" cy="6" r="2.5" />
      <path d="M2 20v-1a3 3 0 013-3h2a3 3 0 013 3v1" />
      <path d="M14 20v-1a3 3 0 013-3h2a3 3 0 013 3v1" />
    </svg>
  ),
  role: (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2" />
      <line x1="2" y1="13" x2="22" y2="13" />
    </svg>
  ),
};

export function ProductSection() {
  const product = PRODUCT_SHOWCASE;

  return (
    <section
      id="product"
      className={`${styles.section} ${styles.feature} ${styles.featureReverse}`}
    >
      <div className={`${styles.featureInner} ${styles.productFeatureInner}`}>
        <div className={`${styles.featureCopy} ${styles.productCopy}`}>
          <RevealOnScroll>
            <span className={styles.eyebrow}>Product</span>
          </RevealOnScroll>
          <RevealOnScroll delay={90}>
            <h2 className={styles.title}>
              Every product is
              <br />
              a stack signature.
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={180}>
            <p className={styles.lead}>
              Behind every product is a stack &mdash; and that stack{" "}
              <strong>is the story</strong> of how it was built.
            </p>
          </RevealOnScroll>
        </div>

        <RevealOnScroll variant="left" className={styles.featureVisual}>
          <div className={styles.productCard}>
            <article className={styles.productDetail}>
              <header className={styles.productHead}>
                <Image
                  className={styles.productIcon}
                  src={product.icon.src}
                  alt=""
                  width={64}
                  height={64}
                />
                <div className={styles.productTitleWrap}>
                  <h3 className={styles.productTitle}>{product.title}</h3>
                  <p className={styles.productTagline}>{product.tagline}</p>
                </div>
              </header>

              <div className={styles.productInfoRow}>
                <div
                  className={styles.productDeveloper}
                  aria-label={`Developer: ${product.developer.name}`}
                >
                  <Image
                    className={styles.productDeveloperAvatar}
                    src={product.developer.avatarSrc}
                    alt=""
                    width={32}
                    height={32}
                  />
                  <span className={styles.productDeveloperName}>
                    {product.developer.name}
                  </span>
                </div>
                <dl className={styles.productInfo} aria-label="Product metadata">
                  {product.projectInfo.map((item) => (
                    <div key={item.label} className={styles.productInfoItem}>
                      <span className={styles.productInfoIcon} aria-hidden="true">
                        {PROJECT_INFO_ICONS[item.icon]}
                      </span>
                      <span className={styles.productInfoCopy}>
                        <dt className={styles.productInfoLabel}>{item.label}</dt>
                        <dd className={styles.productInfoValue}>{item.value}</dd>
                      </span>
                    </div>
                  ))}
                </dl>
              </div>

              <p className={styles.productDesc}>{product.description}</p>

              <div className={styles.productStacks}>
                {product.stacks.map((stack) => (
                  <span key={stack.key} className={styles.productStack}>
                    <TechnologyLogo
                      name={stack.key}
                      alt=""
                      backdrop="auto"
                      className="size-4 rounded-none border-0 bg-transparent"
                      fallbackClassName="text-[9px] text-white"
                      imageClassName="size-full"
                      logoColor="auto"
                    />
                    {stack.name}
                  </span>
                ))}
              </div>
            </article>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
