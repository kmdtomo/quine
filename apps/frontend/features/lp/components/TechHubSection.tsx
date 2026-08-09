import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";

import { HUB_SHOWCASE } from "../data/showcase";
import styles from "../lp.module.css";
import { RevealOnScroll } from "./RevealOnScroll";

const ORBIT_CLASSES = [
  styles.hubOrbit1,
  styles.hubOrbit2,
  styles.hubOrbit3,
  styles.hubOrbit4,
  styles.hubOrbit5,
  styles.hubOrbit6,
];

export function TechHubSection() {
  const hub = HUB_SHOWCASE;

  return (
    <section id="hub" className={`${styles.section} ${styles.feature}`}>
      <div className={styles.featureInner}>
        <div className={styles.featureCopy}>
          <RevealOnScroll>
            <span className={styles.eyebrow}>Hub</span>
          </RevealOnScroll>
          <RevealOnScroll delay={90}>
            <h2 className={styles.title}>
              Every technology
              <br />
              has a home.
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={180}>
            <p className={styles.lead}>
              Tap any logo. Meet the{" "}
              <strong>products built with it</strong> and the{" "}
              <strong>engineers shipping them</strong>. Each stack is its own
              community page.
            </p>
          </RevealOnScroll>
        </div>

        <div className={styles.featureVisual}>
          <RevealOnScroll variant="right">
            <div className={styles.hub}>
              <div className={styles.hubHalo}>
                {hub.orbitKeys.slice(0, 6).map((key, idx) => (
                  <span
                    key={key}
                    className={`${styles.hubOrbit} ${ORBIT_CLASSES[idx]}`}
                  >
                    <TechnologyLogo
                      name={key}
                      alt=""
                      backdrop="auto"
                      className="size-8 rounded-none border-0 bg-transparent"
                      fallbackClassName="text-white"
                      imageClassName="size-full"
                      logoColor="auto"
                    />
                  </span>
                ))}

                <div className={styles.hubCore}>
                  <TechnologyLogo
                    name={hub.centerKey}
                    alt={hub.centerName}
                    backdrop="auto"
                    className="size-16 rounded-none border-0 bg-transparent"
                    fallbackClassName="text-xl text-white"
                    imageClassName="size-full"
                    logoColor="auto"
                  />
                </div>
              </div>

              <div className={styles.hubCaption}>
                <div className={styles.hubName}>{hub.centerName}</div>
                <div className={styles.hubMeta}>
                  <span>
                    <strong>{hub.productCount}</strong> products
                  </span>
                  <span className={styles.hubMetaSep} />
                  <span>
                    <strong>{hub.engineerCount}</strong> engineers
                  </span>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
