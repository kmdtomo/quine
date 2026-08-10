"use client";

import { useEffect } from "react";

const MIN_VERTICAL_DELTA = 6;
const GESTURE_END_DELAY_MS = 180;
const NAVIGATION_LOCK_MS = 560;
const DESKTOP_MIN_WIDTH = 901;

type LpSectionScrollOptions = {
  enabled: boolean;
  targetSelector: string;
};

function getTargetTop(
  target: HTMLElement,
  targetIndex: number,
  targetCount: number,
) {
  if (targetIndex === targetCount - 1) {
    const maxScrollTop =
      document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, maxScrollTop);
  }

  return target.offsetTop;
}

function findNearestTargetIndex(targets: HTMLElement[]) {
  let nearestIndex = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const [index, target] of targets.entries()) {
    const targetTop = getTargetTop(target, index, targets.length);
    const distance = Math.abs(targetTop - window.scrollY);

    if (distance < nearestDistance) {
      nearestIndex = index;
      nearestDistance = distance;
    }
  }

  return nearestIndex;
}

export function useLpSectionScroll({
  enabled,
  targetSelector,
}: LpSectionScrollOptions) {
  useEffect(() => {
    if (!enabled) {
      return;
    }

    const targets = Array.from(
      document.querySelectorAll<HTMLElement>(targetSelector),
    );
    if (targets.length === 0) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let gestureActive = false;
    let navigationLocked = false;
    let gestureTimer = 0;
    let navigationTimer = 0;

    function handleWheel(event: WheelEvent) {
      const verticalDelta = Math.abs(event.deltaY);
      if (
        window.innerWidth < DESKTOP_MIN_WIDTH ||
        reducedMotion.matches ||
        event.ctrlKey ||
        verticalDelta < MIN_VERTICAL_DELTA ||
        verticalDelta <= Math.abs(event.deltaX)
      ) {
        return;
      }

      event.preventDefault();
      window.clearTimeout(gestureTimer);
      gestureTimer = window.setTimeout(() => {
        gestureActive = false;
      }, GESTURE_END_DELAY_MS);

      if (gestureActive || navigationLocked) {
        return;
      }

      gestureActive = true;
      navigationLocked = true;
      window.clearTimeout(navigationTimer);
      navigationTimer = window.setTimeout(() => {
        navigationLocked = false;
      }, NAVIGATION_LOCK_MS);

      const currentIndex = findNearestTargetIndex(targets);
      const direction = event.deltaY > 0 ? 1 : -1;
      const nextIndex = Math.min(
        targets.length - 1,
        Math.max(0, currentIndex + direction),
      );
      const nextTarget = targets[nextIndex];

      if (!nextTarget || nextIndex === currentIndex) {
        return;
      }

      window.scrollTo({
        top: getTargetTop(nextTarget, nextIndex, targets.length),
        behavior: "smooth",
      });
    }

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.clearTimeout(gestureTimer);
      window.clearTimeout(navigationTimer);
    };
  }, [enabled, targetSelector]);
}
