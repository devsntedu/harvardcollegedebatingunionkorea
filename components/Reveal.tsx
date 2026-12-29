"use client";

import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";

type Props = HTMLAttributes<HTMLElement> & {
  as?: "div" | "h2" | "h3" | "p" | "article" | "ol" | "details";
  children: ReactNode;
};

/** Fades its content up the first time it scrolls into view. */
export default function Reveal({ as = "div", className = "", children, ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const classes = [className, "reveal", shown && "in"].filter(Boolean).join(" ");
  const Tag = as as "div"; // every allowed tag takes the same props used here
  return (
    <Tag {...rest} ref={ref} className={classes}>
      {children}
    </Tag>
  );
}
