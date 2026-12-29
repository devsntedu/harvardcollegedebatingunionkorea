"use client";

import { useEffect, useRef, useState } from "react";
import { clamp, prefersReducedMotion } from "@/lib/motion";

/** Counts from 0 to `end` once, when it scrolls into view. */
export default function CountUp({ end, suffix = "" }: { end: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [text, setText] = useState(`${end}${suffix}`);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const p = clamp((now - start) / 1100, 0, 1);
        setText(`${Math.round(end * (1 - (1 - p) ** 3))}${p === 1 ? suffix : ""}`);
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [end, suffix]);

  return <span ref={ref}>{text}</span>;
}
