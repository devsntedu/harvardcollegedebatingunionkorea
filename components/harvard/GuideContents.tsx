"use client";

import { useState } from "react";
import { useScroll } from "@/lib/motion";

/** Titles as plain text. Sections are numbered by position: 1.1, 1.2, 2.1. */
export type Chapter = { title: string; sections: string[] };
const sectionId = (no: string) => `s${no.replace(".", "-")}`;

/** `compact` lists sections only for the chapter being read, so the sidebar never needs its own scrolling. */
function Links({ chapters, active, compact, onPick }: { chapters: Chapter[]; active: string; compact?: boolean; onPick?: () => void }) {
  return chapters.map((chapter, c) => (
    <div key={c}>
      <p><a href={`#${sectionId(`${c + 1}.1`)}`} onClick={onPick}>{chapter.title}</a></p>
      <ul hidden={compact && !active.startsWith(`${c + 1}.`)}>
        {chapter.sections.map((title, i) => {
          const no = `${c + 1}.${i + 1}`;
          return (
            <li key={no}>
              <a href={`#${sectionId(no)}`} aria-current={active === no ? "true" : undefined} onClick={onPick}>{title}</a>
            </li>
          );
        })}
      </ul>
    </div>
  ));
}

/** Contents list: a sidebar that follows the reader on wide screens, a fold-out bar on small ones. */
export default function GuideContents({ chapters }: { chapters: Chapter[] }) {
  const allNumbers = chapters.flatMap((c, i) => c.sections.map((_, j) => `${i + 1}.${j + 1}`));
  const [active, setActive] = useState(allNumbers[0] ?? "");
  const [open, setOpen] = useState(false);

  useScroll(() => {
    const line = window.innerHeight * 0.3;
    setActive(
      allNumbers.findLast((no) => (document.getElementById(sectionId(no))?.getBoundingClientRect().top ?? Infinity) < line) ??
        allNumbers[0] ?? "",
    );
  });

  return (
    <>
      <nav className="guide-side" aria-label="Guide contents"><Links chapters={chapters} active={active} compact /></nav>
      <nav className="guide-fold" aria-label="Guide contents">
        <button type="button" aria-expanded={open} aria-controls="guide-menu" onClick={() => setOpen(!open)}>Contents</button>
        <div id="guide-menu" hidden={!open}><Links chapters={chapters} active={active} onPick={() => setOpen(false)} /></div>
      </nav>
    </>
  );
}
