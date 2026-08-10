import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";

import {
  HUB_SHOWCASE,
  type HubOrbitEmphasis,
} from "../data/showcase";
import styles from "../lp.module.css";
import { RevealOnScroll } from "./RevealOnScroll";

const ORBIT_CLASSES = [
  styles.hubOrbit1,
  styles.hubOrbit2,
  styles.hubOrbit3,
  styles.hubOrbit4,
  styles.hubOrbit5,
  styles.hubOrbit6,
  styles.hubOrbit7,
  styles.hubOrbit8,
  styles.hubOrbit9,
  styles.hubOrbit10,
];

const ORBIT_EMPHASIS_CLASSES: Record<HubOrbitEmphasis, string> = {
  strong: styles.hubOrbitStrong,
  medium: styles.hubOrbitMedium,
  soft: styles.hubOrbitSoft,
};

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
                {hub.orbitItems.slice(0, 10).map((item, idx) => (
                  <span
                    key={item.key}
                    className={`${styles.hubOrbit} ${ORBIT_CLASSES[idx]} ${ORBIT_EMPHASIS_CLASSES[item.emphasis]}`}
                  >
                    <TechnologyLogo
                      name={item.key}
                      alt=""
                      backdrop="auto"
                      className={`${styles.hubOrbitLogo} rounded-none border-0 bg-transparent`}
                      fallbackClassName="text-white"
                      imageClassName="size-full"
                      logoColor="auto"
                    />
                  </span>
                ))}

                <div className={styles.hubCore}>
                  <TechnologyLogo
                    name={hub.centerKey}
                    alt=""
                    backdrop="auto"
                    className={`${styles.hubCoreLogo} rounded-none border-0 bg-transparent`}
                    fallbackClassName="text-xl text-white"
                    imageClassName="size-full"
                    logoColor="auto"
                  />
                  <div className={styles.hubName}>{hub.centerName}</div>
                  <div className={styles.hubMeta}>
                    <span className={styles.hubMetric}>
                      <strong>{hub.productCount}</strong>
                      <span>products</span>
                    </span>
                    <span className={styles.hubMetaSep} />
                    <span className={styles.hubMetric}>
                      <strong>{hub.engineerCount}</strong>
                      <span>engineers</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
