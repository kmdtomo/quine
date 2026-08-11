import styles from "../lp.module.css";
import { RevealOnScroll } from "./RevealOnScroll";

export function FinalCtaSection({ onSignupOpen }: { onSignupOpen: () => void }) {
  return (
    <section className={styles.section}>
      <div className={styles.cta}>
        <RevealOnScroll>
          <h2 className={styles.ctaTitle}>
            Built in stack.
            <br />
            <span className={styles.ctaTitleAccent}>Found by stack.</span>
          </h2>
        </RevealOnScroll>
        <RevealOnScroll delay={180}>
          <button
            type="button"
            className={`${styles.heroBtn} ${styles.heroBtnPrimary}`}
            onClick={onSignupOpen}
          >
            Get started
          </button>
        </RevealOnScroll>
      </div>
    </section>
  );
}
