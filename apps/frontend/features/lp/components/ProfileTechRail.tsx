"use client";

import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";

import { PROFILE_TECH_RAIL } from "../data/showcase";
import styles from "../lp.module.css";
import { useDragScroll } from "../use-drag-scroll";

export function ProfileTechRail() {
  const railRef = useDragScroll<HTMLDivElement>({
    draggingClassName: styles.profileRailDragging,
    speed: 1.4,
  });

  return (
    <div ref={railRef} className={styles.profileRail}>
      <div className={styles.profileRailTrack}>
        {PROFILE_TECH_RAIL.map((tech) => (
          <div key={tech.key} className={styles.techItemWrapper}>
            <div className={styles.techItem}>
              <div className={styles.techItemBg} aria-hidden="true" />
              <div className={styles.techItemLogoWrapper}>
                <TechnologyLogo
                  name={tech.key}
                  alt={tech.name}
                  backdrop="auto"
                  className={`${styles.techItemLogo} rounded-none border-0 bg-transparent`}
                  fallbackClassName="text-white"
                  imageClassName="size-full"
                  logoColor="auto"
                />
              </div>
              <div className={styles.techItemNameWrapper}>
                <span className={styles.techItemName}>{tech.name}</span>
              </div>
            </div>
            <div className={styles.techItemYears}>{tech.years} year</div>
          </div>
        ))}
      </div>
    </div>
  );
}
