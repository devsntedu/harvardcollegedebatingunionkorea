import type { ReactNode } from "react";
import { isFull } from "@/lib/cms/schema";
import type { Block, LinkMap, PageDoc, Section } from "@/lib/cms/types";
import ApplyDock from "./ApplyDock";
import { resolveLink } from "@/lib/cms/links";
import { plainText } from "@/lib/cms/richtext";
import { drawBlock, viewKit } from "./blocks";

/** Edge-to-edge blocks bring their own spacing, so their section adds none. */
export const isEdge = (s: Section) => s.columns.flat().some(isFull);

export function sectionClass(s: Section) {
  if (isEdge(s)) return "cms-full";
  return [
    s.layout === "full" ? "cms-section cms-bleed" : "cms-section",
    `cms-tone-${s.tone}`,
    `cms-space-y-${s.space}`,
    s.joined && "cms-joined",
  ].filter(Boolean).join(" ");
}

export const columnsClass = (s: Section) =>
  isEdge(s) ? undefined : s.layout === "full" ? "cms-cols" : `wrap cms-cols cms-cols-${s.layout}`;

export function SectionView({ section, draw }: { section: Section; draw: (block: Block) => ReactNode }) {
  return (
    <section className={sectionClass(section)} id={section.anchor || undefined}>
      <div className={columnsClass(section)}>
        {section.columns.map((blocks, i) => (
          <div className="cms-col" key={i}>
            {blocks.map((b) => <div className={`cms-block cms-is-${b.type}`} key={b.id}>{draw(b)}</div>)}
          </div>
        ))}
      </div>
    </section>
  );
}

/** A finished page, as visitors see it. */
export default function PageView({ doc, pages }: { doc: PageDoc; pages: LinkMap }) {
  const kit = viewKit(pages);
  const dock = doc.sections.flatMap((s) => s.columns.flat()).find((b) => b.type === "hero" && b.p.dock && b.p.style === "video");
  const button = dock?.p.buttons[0];
  const href = button && resolveLink(button.link, pages);
  return (
    <>
      {doc.sections.map((s) => <SectionView key={s.id} section={s} draw={(b) => drawBlock(b, kit)} />)}
      {href && <ApplyDock href={href} label={plainText(button.label)} />}
    </>
  );
}
