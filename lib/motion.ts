"use client";

import { useEffect, useEffectEvent } from "react";

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs `update` on mount and then at most once per frame while scrolling or resizing. */
export function useScroll(update: () => void) {
  const run = useEffectEvent(update);
  useEffect(() => {
    let frame = 0;
    const queue = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        run();
      });
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
}
