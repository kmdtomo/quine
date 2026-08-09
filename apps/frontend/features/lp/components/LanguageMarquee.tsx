import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";

import { MARQUEE_TECHNOLOGIES } from "../data/showcase";
import styles from "../lp.module.css";

export function LanguageMarquee() {
  return (
    <section className={styles.marquee} aria-label="Supported technologies">
      <div className={styles.marqueeViewport}>
        <div className={styles.marqueeTrack}>
          <div className={styles.marqueeSet}>
            {MARQUEE_TECHNOLOGIES.map((tech) => (
              <TechnologyLogo
                key={`a-${tech.key}`}
                name={tech.key}
                alt={tech.name}
                backdrop="auto"
                className={`${styles.marqueeIcon} rounded-none border-0 bg-transparent`}
                fallbackClassName="text-white"
                imageClassName="size-full"
                logoColor="auto"
              />
            ))}
          </div>
          <div className={styles.marqueeSet} aria-hidden="true">
            {MARQUEE_TECHNOLOGIES.map((tech) => (
              <TechnologyLogo
                key={`b-${tech.key}`}
                name={tech.key}
                className={`${styles.marqueeIcon} rounded-none border-0 bg-transparent`}
                backdrop="auto"
                fallbackClassName="text-white"
                imageClassName="size-full"
                logoColor="auto"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
