"use client";

import { useRef, type PointerEvent as ReactPointerEvent } from "react";

import { TechnologyLogo } from "@/components/tech-stack/TechnologyLogo";

import { MARQUEE_TECHNOLOGIES } from "../data/showcase";
import styles from "../lp.module.css";

type MarqueeDrag = {
  animation: Animation;
  distance: number;
  duration: number;
  pointerId: number;
  startTime: number;
  startX: number;
};

export function LanguageMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<MarqueeDrag | null>(null);

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !event.isPrimary) {
      return;
    }

    const track = trackRef.current;
    const animation = track?.getAnimations()[0];
    const currentTime = animation?.currentTime;
    const duration = animation?.effect?.getComputedTiming().duration;
    const distance = track ? track.scrollWidth / 2 : 0;

    if (
      !animation ||
      typeof currentTime !== "number" ||
      typeof duration !== "number" ||
      !Number.isFinite(currentTime) ||
      !Number.isFinite(duration) ||
      duration <= 0 ||
      distance <= 0
    ) {
      return;
    }

    animation.pause();
    dragRef.current = {
      animation,
      distance,
      duration,
      pointerId: event.pointerId,
      startTime: currentTime,
      startX: event.clientX,
    };
    event.currentTarget.dataset.dragging = "true";
    event.currentTarget.setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - drag.startX;
    const nextTime =
      drag.startTime - (deltaX / drag.distance) * drag.duration;
    drag.animation.currentTime = normalizeTime(nextTime, drag.duration);
    event.preventDefault();
  }

  function handlePointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    dragRef.current = null;
    delete event.currentTarget.dataset.dragging;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (
      !event.currentTarget.matches(":hover") &&
      shouldAutoplayMarquee()
    ) {
      drag.animation.play();
    }
  }

  function handlePointerEnter() {
    trackRef.current?.getAnimations()[0]?.pause();
  }

  function handlePointerLeave() {
    if (dragRef.current || !shouldAutoplayMarquee()) {
      return;
    }
    trackRef.current?.getAnimations()[0]?.play();
  }

  return (
    <section
      className={styles.marquee}
      aria-label="Supported technologies. Drag horizontally to browse."
    >
      <div
        className={styles.marqueeViewport}
        onLostPointerCapture={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onPointerDown={handlePointerDown}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
      >
        <div ref={trackRef} className={styles.marqueeTrack}>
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

function normalizeTime(time: number, duration: number) {
  return ((time % duration) + duration) % duration;
}

function shouldAutoplayMarquee() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
