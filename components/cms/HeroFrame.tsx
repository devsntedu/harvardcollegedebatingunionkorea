"use client";

import { useRef } from "react";
import AutoVideo from "@/components/AutoVideo";
import { clamp, prefersReducedMotion, useScroll } from "@/lib/motion";
import type { Clip } from "@/lib/cms/types";

/** Video that starts full width and shrinks into a rounded frame while scrolling (--p goes 0 to 1). */
export default function HeroFrame({ clip }: { clip: Clip | null }) {
  const frame = useRef<HTMLDivElement>(null);
  useScroll(() => {
    if (!frame.current || prefersReducedMotion()) return;
    const range = window.innerHeight * 0.55;
    const top = frame.current.getBoundingClientRect().top;
    frame.current.style.setProperty("--p", clamp((range - top) / range, 0, 1).toFixed(3));
  });
  return <div className="hero-frame" ref={frame}>{clip && <AutoVideo clip={clip} />}</div>;
}
