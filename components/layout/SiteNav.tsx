"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useScroll } from "@/lib/motion";
import { routes } from "@/lib/routes";

type Item = { href: string; label: string };
type Props = {
  items: Item[];
  cta?: Item;
  /** For one-page sections: every section id in page order, used to highlight the menu. */
  trackIds?: string[];
};

export default function SiteNav({ items, cta, trackIds = [] }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("");
  const menuButton = useRef<HTMLButtonElement>(null);

  useScroll(() => {
    setScrolled(window.scrollY > 8);
    const line = window.innerHeight * 0.4;
    setActiveId(
      trackIds.findLast((id) => {
        const el = document.getElementById(id);
        return el !== null && el.getBoundingClientRect().top < line;
      }) ?? "",
    );
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => {
    const [, id] = href.split("#");
    return id ? id === activeId : href === pathname;
  };

  // Shown in the bar on wide screens and inside the fold-out menu on phones.
  const ctaLink = (className: string) =>
    cta && (cta.href.startsWith("/") ? (
      <Link className={className} href={cta.href} onClick={() => setOpen(false)}>{cta.label}</Link>
    ) : (
      <a className={className} href={cta.href} target="_blank" rel="noopener">{cta.label}</a>
    ));

  return (
    <header className={`nav ${scrolled ? "is-scrolled" : ""}`}>
      <div className="nav-inner">
        <div className="brand-group">
          <Link href={routes.home}>Harvard College Debating Union</Link>
        </div>
        <nav className={`nav-links ${open ? "is-open" : ""}`} id="menu" aria-label={"Main menu"}>
          {items.map((item, i) => (
            <Link
              key={i}
              href={item.href}
              className={isActive(item.href) ? "is-on" : undefined}
              aria-current={item.href === pathname ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          {ctaLink("btn nav-cta")}
        </nav>
        {ctaLink("btn btn-small")}
        <button
          ref={menuButton}
          className="menu-btn"
          type="button"
          aria-expanded={open}
          aria-controls="menu"
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          <span /><span />
        </button>
      </div>
    </header>
  );
}
