"use client";

import { useT } from "../i18n";
import { memo, useMemo, type DragEvent, type MouseEvent, type ReactNode } from "react";
import { drawBlock, type Kit } from "@/components/cms/blocks";
import { columnsClass, isEdge, sectionClass } from "@/components/cms/PageView";
import { blockTypes, isFull } from "@/lib/cms/schema";
import type { Block, LinkMap, PageDoc, Section } from "@/lib/cms/types";
import { Icon } from "../ui";
import { useActions, type Drag, type Selection } from "./context";
import EditText from "./EditText";
import { duplicateBlock, duplicateSection, nudgeBlock, nudgeSection, removeBlock, removeSection, type Spot } from "./ops";

/** A "+" between two things. While something is dragged, it is also the place to drop it. */
function Gap({ label, active, onAdd, onDrop, className = "" }: { label: string; active: boolean; onAdd: () => void; onDrop: () => void; className?: string }) {
  const { t } = useT();
  const over = (on: boolean) => (e: DragEvent) => { if (active) { e.preventDefault(); e.stopPropagation(); e.currentTarget.classList.toggle("is-over", on); } };
  return (
    <div
      className={`adm-gap ${active ? "is-drop" : ""} ${className}`}
      onDragEnter={over(true)} onDragOver={over(true)} onDragLeave={over(false)}
      onDrop={(e) => { if (!active) return; e.preventDefault(); e.stopPropagation(); e.currentTarget.classList.remove("is-over"); onDrop(); }}
    >
      <button type="button" onClick={(e) => { e.stopPropagation(); onAdd(); }}><Icon name="plus" /> <span>{t(label)}</span></button>
    </div>
  );
}

type Tool = { icon: string; label: string; run: () => void; off?: boolean };
function Tools({ name, className, drag, tools }: { name: string; className: string; drag?: Drag; tools: Tool[] }) {
  const { t } = useT();
  const { setDrag } = useActions();
  return (
    <div className={`adm-tools ${className}`} role="toolbar" aria-label={t("{0} tools", t(name))} onClick={(e) => e.stopPropagation()}>
      {drag && (
        <span
          className="adm-handle" draggable title={t("Drag to move")} aria-hidden="true"
          onDragStart={(e) => {
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", "");
            // Chrome cancels the drag if the page changes in the same moment.
            setTimeout(() => setDrag(drag), 0);
          }}
          onDragEnd={() => setDrag(null)}
        ><Icon name="drag" /></span>
      )}
      <b>{t(name)}</b>
      {tools.map((x) => <button key={x.label} type="button" title={t(x.label)} aria-label={t(x.label)} disabled={x.off} onClick={x.run}><Icon name={x.icon} /></button>)}
    </div>
  );
}

const BlockBox = memo(function BlockBox({ block, selected, pages }: { block: Block; selected: boolean; pages: LinkMap }) {
  const { change, select, settings } = useActions();
  const content = useMemo(() => {
    const kit: Kit = {
      edit: true, pages,
      text: (path, value, tag, { rich, className } = {}) => (
        <EditText key={path} block={block.id} path={path} value={value ?? ""} tag={tag} rich={rich} className={className} />
      ),
    };
    return drawBlock(block, kit);
  }, [block, pages]);
  const act = (f: typeof removeBlock) => () => change((doc) => f(doc, block.id));
  return (
    <div
      className={`cms-block cms-is-${block.type} adm-block ${selected ? "is-sel" : ""}`} data-block={block.id} data-type={block.type}
      onClick={(e: MouseEvent) => {
        e.stopPropagation();
        const me = { type: "block", id: block.id } as const;
        const at = e.target as Element;
        if (at.closest(".adm-edit")) return select(me);
        // Words are typed in place. Anything else, such as a picture, opens its settings.
        const img = at.closest("img") ?? at.querySelector(":scope > img");
        const src = img?.getAttribute("src") ?? undefined;
        settings(me, src && (new URL(src, location.href).searchParams.get("url") ?? src), img ?? undefined);
      }}
      onFocus={() => select({ type: "block", id: block.id })}
    >
      {content}
      <Tools
        name={blockTypes[block.type].label} className="adm-block-tools" drag={isFull(block) ? undefined : { type: "block", id: block.id }}
        tools={[
          { icon: "sliders", label: "Settings", run: () => settings({ type: "block", id: block.id }) },
          { icon: "up", label: "Move up", run: () => change((d) => nudgeBlock(d, block.id, -1)) },
          { icon: "down", label: "Move down", run: () => change((d) => nudgeBlock(d, block.id, 1)) },
          { icon: "copy", label: "Copy", run: act(duplicateBlock) },
          { icon: "trash", label: "Delete", run: () => { act(removeBlock)(); select(null); } },
        ]}
      />
    </div>
  );
});

type SectionProps = { section: Section; index: number; last: boolean; selection: Selection; drag: Drag; pages: LinkMap };
const SectionBox = memo(function SectionBox({ section, index, last, selection, drag, pages }: SectionProps) {
  const { change, select, settings, askBlock, askSection, drop } = useActions();
  const edge = isEdge(section);
  const selected = selection?.type === "section" && selection.id === section.id;
  const gap = (column: number, at: number): ReactNode => {
    const spot: Spot = { section: section.id, column, index: at };
    return <Gap label="Add a block" active={drag?.type === "block"} onAdd={() => askBlock(spot)} onDrop={() => drop(spot)} />;
  };
  const sectionGap = (at: number, className: string) => (
    <Gap label="Add a section" className={`adm-gap-section ${className}`} active={drag?.type === "section"} onAdd={() => askSection(at)} onDrop={() => drop({ sectionIndex: at })} />
  );
  return (
    <section className={`${sectionClass(section)} adm-section ${selected ? "is-sel" : ""}`} data-section={section.id} onClick={() => select({ type: "section", id: section.id })}>
      {index === 0 && sectionGap(0, "is-top")}
      <div className={columnsClass(section)}>
        {section.columns.map((blocks, c) => (
          <div className={`cms-col ${blocks.length ? "" : "adm-empty-col"}`} key={c}>
            {blocks.map((b, i) => (
              <div className="adm-slot" key={b.id}>
                {!edge && i === 0 && <div className="adm-gap-first">{gap(c, 0)}</div>}
                <BlockBox block={b} pages={pages} selected={selection?.type === "block" && selection.id === b.id} />
                {!edge && gap(c, i + 1)}
              </div>
            ))}
            {!blocks.length && gap(c, 0)}
          </div>
        ))}
      </div>
      {!edge && (
        <Tools
          name="Section" className="adm-section-tools" drag={{ type: "section", id: section.id }}
          tools={[
            { icon: "sliders", label: "Columns and background", run: () => settings({ type: "section", id: section.id }) },
            { icon: "up", label: "Move section up", run: () => change((d) => nudgeSection(d, section.id, -1)), off: index === 0 },
            { icon: "down", label: "Move section down", run: () => change((d) => nudgeSection(d, section.id, 1)), off: last },
            { icon: "copy", label: "Copy section", run: () => change((d) => duplicateSection(d, section.id)) },
            { icon: "trash", label: "Delete section", run: () => { change((d) => removeSection(d, section.id)); select(null); } },
          ]}
        />
      )}
      {sectionGap(index + 1, "is-bottom")}
    </section>
  );
});

/** The page itself, with editing controls on top. */
export default function Canvas({ doc, selection, drag, pages }: { doc: PageDoc; selection: Selection; drag: Drag; pages: LinkMap }) {
  const { askSection } = useActions();
  const { t } = useT();
  // Links and fold-outs shouldn't do anything while editing.
  const hold = (e: MouseEvent) => { if ((e.target as Element).closest("a, summary")) e.preventDefault(); };
  if (!doc.sections.length) {
    return <div className="adm-blank"><h2>{t("This page is empty")}</h2><p>{t("Add a section, then fill it with text, pictures and more.")}</p><button type="button" className="adm-btn adm-primary" onClick={() => askSection(0)}>{t("Add a section")}</button></div>;
  }
  return (
    <div onClickCapture={hold}>
      {doc.sections.map((s, i) => {
        // Sections without the selected item keep the same props, so they don't redraw.
        const mine = selection && (selection.id === s.id || s.columns.some((c) => c.some((b) => b.id === selection.id)));
        return <SectionBox key={s.id} section={s} index={i} last={i === doc.sections.length - 1} selection={mine ? selection : null} drag={drag} pages={pages} />;
      })}
    </div>
  );
}
