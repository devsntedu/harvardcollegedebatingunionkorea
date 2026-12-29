"use client";

import { useState } from "react";
import { isExternal } from "@/lib/cms/links";
import { useScroll } from "@/lib/motion";

/** Phone-only button bar, shown between the hero and the closing banner. */
export default function ApplyDock({ href, label }: { href: string; label: string }) {
  const [shown, setShown] = useState(false);

  useScroll(() => {
    const hero = document.querySelector(".hero-frame");
    if (!hero) return;
    const end = document.querySelector(".apply")?.getBoundingClientRect().top ?? Infinity;
    setShown(hero.getBoundingClientRect().top < 60 && end > window.innerHeight * 0.7);
  });

  return (
    <div className={`dock ${shown ? "is-on" : ""}`} inert={!shown}>
      <a className="btn" href={href} {...(isExternal(href) && { target: "_blank", rel: "noopener" })}>{label}</a>
    </div>
  );
}
