"use client";

import { useT } from "./i18n";
import { useEffect, useRef, useState, type ReactNode } from "react";

const paths: Record<string, string> = {
  up: "M12 19V5M6 11l6-6 6 6", down: "M12 5v14M6 13l6 6 6-6", copy: "M9 9h11v11H9zM5 15H4V4h11v1", trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  plus: "M12 5v14M5 12h14", close: "M6 6l12 12M18 6L6 18", undo: "M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3", redo: "M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3",
  drag: "M9 5v.01M15 5v.01M9 12v.01M15 12v.01M9 19v.01M15 19v.01", back: "M15 5l-7 7 7 7", link: "M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1",
  page: "M6 3h8l5 5v13H6zM14 3v5h5", desktop: "M3 5h18v11H3zM9 20h6M12 16v4", phone: "M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2",
  inbox: "M4 4h16v16H4zM4 14h5l1 2h4l1-2h5", pencil: "M4 20l1-4L16 5l3 3L8 19zM14 7l3 3", sliders: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4", more: "M5 12v.01M12 12v.01M19 12v.01",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6", clock: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2", "eye-off": "M4 4l16 16M9.5 5.4A9.6 9.6 0 0112 5c5 0 8.5 4.500 9.500 7a13 13 0 01-2.600 3.700M6.300 7.200A13 13 0 002.500 12c1 2.500 4.500 7 9.500 7a9 9 0 004.200-1M10 10a3 3 0 004 4",
  check: "M5 12.500l4.500 4.500L19 7.500",
  list: "M9 6h11M9 12h11M9 18h11M4 6v.01M4 12v.01M4 18v.01",
};

export function Icon({ name }: { name: keyof typeof paths | string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth={name === "drag" || name === "more" ? 3 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

type DialogProps = { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; size?: "small" | "wide" | "full" };

export function Dialog({ title, onClose, children, footer, size = "small" }: DialogProps) {
  const { t } = useT();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`adm adm-dialog adm-dialog-${size}`}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
    >
      <div className="adm-dialog-in">
        <header><h2>{title}</h2><button type="button" className="adm-icon" aria-label={t("Close")} onClick={onClose}><Icon name="close" /></button></header>
        <div className="adm-dialog-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </dialog>
  );
}

type MenuEntry = { icon: string; label: string; href?: string; run?: () => void };

/** The "…" button with less common actions. */
export function Menu({ label, items }: { label: string; items: (MenuEntry | false)[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: Event) => { if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false); };
    // Clicking inside the page view moves the focus there, which this page only notices as a blur.
    const blur = () => setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    window.addEventListener("blur", blur);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", away);
      window.removeEventListener("blur", blur);
    };
  }, [open]);
  return (
    <div className="adm-menu" ref={ref}>
      <button type="button" className="adm-icon" title={label} aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="more" /></button>
      {open && (
        <ul onClick={() => setOpen(false)}>
          {items.filter((i) => !!i).map((i) => (
            <li key={i.label}>{i.href ? <a href={i.href} target="_blank"><Icon name={i.icon} />{i.label}</a> : <button type="button" onClick={i.run}><Icon name={i.icon} />{i.label}</button>}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
