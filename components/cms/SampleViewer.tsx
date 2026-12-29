"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import type { Picture } from "@/lib/cms/types";

const Arrow = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={flip ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

/** Sample pages. Clicking one opens a viewer over the page, where visitors swipe or click to the next. */
export default function SampleViewer({ images }: { images: Picture[] }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  /** The page being moved to, and whether a button (not a finger) is moving it. */
  const target = useRef(0);
  const auto = useRef(false);

  useEffect(() => {
    if (!open) return;
    dialog.current!.showModal();
    track.current!.scrollTo({ left: target.current * track.current!.clientWidth, behavior: "instant" });
  }, [open]);

  const show = (n: number) => {
    target.current = n;
    setIndex(n);
    setOpen(true);
  };
  const go = (step: number) => {
    const n = Math.min(Math.max(target.current + step, 0), images.length - 1);
    if (n === target.current) return;
    target.current = n;
    auto.current = true;
    setIndex(n);
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.current!.scrollTo({ left: n * track.current!.clientWidth, behavior: calm ? "instant" : "smooth" });
  };
  const onScroll = () => {
    const { scrollLeft, clientWidth } = track.current!;
    if (auto.current) {
      if (Math.abs(scrollLeft - target.current * clientWidth) < 2) auto.current = false;
      return;
    }
    target.current = Math.round(scrollLeft / clientWidth);
    setIndex(target.current);
  };
  const byHand = () => { auto.current = false; };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    go(e.key === "ArrowRight" ? 1 : -1);
  };
  // Anywhere around the page and the buttons closes the viewer.
  const onClick = (e: MouseEvent) => { if (!(e.target as Element).closest("img, button")) dialog.current!.close(); };

  return (
    <>
      <div className="samples">
        {images.map((v, i) => (
          <button key={i} type="button" aria-haspopup="dialog" aria-label={`${v.alt || `Picture ${i + 1}`}: view larger`} onClick={() => show(i)}>
            <Image src={v.src} alt="" width={v.w} height={v.h} sizes="(max-width: 600px) 50vw, 180px" style={{ objectPosition: v.focus }} />
          </button>
        ))}
      </div>
      {open && (
        <dialog ref={dialog} className="viewer" aria-label="Pictures" onClose={() => setOpen(false)} onKeyDown={onKeyDown} onClick={onClick}>
          <div className="viewer-track" ref={track} onScroll={onScroll} onPointerDown={byHand} onWheel={byHand}>
            {images.map((v, i) => (
              // The original file, so small print stays sharp.
              <div key={i} aria-hidden={i !== index}><Image src={v.src} alt={v.alt} width={v.w} height={v.h} unoptimized draggable={false} /></div>
            ))}
          </div>
          <button type="button" className="viewer-close" aria-label="Close" onClick={() => dialog.current!.close()}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          {/* Buttons at either end stay focusable, or the arrow keys would stop working there. */}
          {images.length > 1 && (
            <>
              <button type="button" className="viewer-prev" aria-label="Previous" aria-disabled={index === 0} onClick={() => go(-1)}><Arrow flip /></button>
              <button type="button" className="viewer-next" aria-label="Next" aria-disabled={index === images.length - 1} onClick={() => go(1)}><Arrow /></button>
              <p className="viewer-count" aria-live="polite">{index + 1} / {images.length}</p>
            </>
          )}
        </dialog>
      )}
    </>
  );
}
