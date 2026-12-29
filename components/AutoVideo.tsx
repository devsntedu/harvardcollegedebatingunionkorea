"use client";

import { useEffect, useRef } from "react";
import type { Clip } from "@/lib/cms/types";
import { prefersReducedMotion } from "@/lib/motion";

/** Decorative looping video that plays only while on screen. */
export default function AutoVideo({ clip }: { clip: Clip }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      muted
      loop
      playsInline
      preload="none"
      poster={clip.poster || undefined}
      src={clip.src}
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
