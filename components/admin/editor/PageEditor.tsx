"use client";

import { useT } from "../i18n";
import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { themeProps } from "@/components/cms/theme";
import SiteNav from "@/components/layout/SiteNav";
import type { EditablePage, LinkTarget } from "@/lib/admin/types";
import { resolveLink, slugProblem } from "@/lib/cms/links";
import { blockTypes, isFull, newBlock, type Field } from "@/lib/cms/schema";
import { mainKey, type LinkMap, type MenuDoc, type MenuItem, type PageDoc, type Props, type Section } from "@/lib/cms/types";
import { Icon } from "../ui";
import Canvas from "./Canvas";
import { ActionsContext, LinksContext, type Drag, type EditorActions, type Selection } from "./context";
import EditorFrame from "./EditorFrame";
import { FormatBar } from "./EditText";
import Fields from "./Fields";
import { findBlock, insertBlock, insertSection, moveBlock, moveSection, newSection, setLayout, updateBlock, updateSection, type Spot } from "./ops";
import { BlockPicker, LayoutArt, layoutNames, SectionPicker } from "./Pickers";
import { useDraft } from "./useDraft";
import "@/components/cms/home.css";
import "@/components/cms/harvard.css";
import "@/components/cms/cms.css";

type Focus = { selection: Selection; panel: boolean; src?: string };
type Place = { side: "left" | "right"; at: { x: number; y: number } | null };
const nothing: Focus = { selection: null, panel: false };
const same = (a: Selection, b: Selection) => a?.id === b?.id && a?.type === b?.type;

/** Settings that float over the page. Drag the title to move them out of the way. */
function Panel({ title, place, onMove, onClose, children }: { title: string; place: Place; onMove: (at: { x: number; y: number }) => void; onClose: () => void; children: ReactNode }) {
  const { t } = useT();
  const ref = useRef<HTMLElement>(null);
  const grab = (e: ReactPointerEvent) => {
    if ((e.target as Element).closest("button")) return;
    const box = ref.current!.getBoundingClientRect();
    const [dx, dy] = [e.clientX - box.left, e.clientY - box.top];
    const move = (m: PointerEvent) => onMove({
      x: Math.min(Math.max(m.clientX - dx, 8), window.innerWidth - box.width - 8),
      y: Math.min(Math.max(m.clientY - dy, 68), window.innerHeight - 80),
    });
    const stop = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  };
  return (
    <aside ref={ref} className={`adm adm-pane is-${place.side}`} aria-label={t("Settings")} style={place.at ? { left: place.at.x, top: place.at.y, right: "auto", maxHeight: `calc(100dvh - ${place.at.y + 16}px)` } : undefined}>
      <div className="adm-pane-head" onPointerDown={grab}><h2>{title}</h2><button type="button" className="adm-icon" aria-label={t("Close settings")} onClick={onClose}><Icon name="close" /></button></div>
      <div className="adm-pane-body">{children}</div>
    </aside>
  );
}

const tipKey = "debate-admin-tip";
/** Shown until someone closes it once on this computer. */
function Tip() {
  const { t } = useT();
  const [closed, setClosed] = useState(false);
  const seen = useSyncExternalStore(() => () => {}, () => localStorage.getItem(tipKey), () => "1");
  if (seen || closed) return null;
  return (
    <div className="adm adm-tip" role="note">
      <p><strong>{t("Click any words to change them.")}</strong> {t("Click a picture to replace it, or use + to add something new.")}</p>
      <button type="button" className="adm-btn" onClick={() => { localStorage.setItem(tipKey, "1"); setClosed(true); }}>{t("Got it")}</button>
    </div>
  );
}

/** Counts buttons that would be hidden because they don't open anything. */
function deadButtons(doc: PageDoc, pages: LinkMap) {
  let count = 0;
  const walk = (fields: Field[], p: Props) => fields.forEach((f) => {
    if (f.t !== "list") return;
    (p[f.k] as Props[]).forEach((x) => {
      if (f.k === "buttons" && !resolveLink(x.link, pages)) count++;
      walk(f.item!, x);
    });
  });
  doc.sections.forEach((s) => s.columns.flat().forEach((b) => walk(blockTypes[b.type].fields, b.p)));
  return count;
}

function SectionPane({ section, change }: { section: Section; change: EditorActions["change"] }) {
  const { t } = useT();
  const set = (patch: Partial<Section>, key?: string) => change((d) => updateSection(d, section.id, patch), key);
  const linkName = (
    <label className="adm-field">{t("Link name")}
      <input value={section.anchor} placeholder="coaches" maxLength={60} onChange={(e) => set({ anchor: e.target.value.replace(/\s+/g, "-").replace(/[^\w-]/g, "") }, `${section.id}.anchor`)} />
      <small>{t("Give this section a short English name if you want menus and buttons to jump to it.")}</small>
    </label>
  );
  if (section.columns.flat().some(isFull)) return <><p className="adm-hint">{t("This block fills the whole width, so its section has no columns. Add a new section below it for more blocks.")}</p>{linkName}</>;
  return (
    <>
      <div className="adm-field" role="group" aria-label={t("Columns")}>
        <span>{t("Columns")}</span>
        <div className="adm-layouts">
          {layoutNames.map(([id, name, parts]) => (
            <button key={id} type="button" aria-pressed={section.layout === id} onClick={() => change((d) => setLayout(d, section.id, id))}><LayoutArt parts={parts} full={id === "full"} />{t(name)}</button>
          ))}
        </div>
      </div>
      <label className="adm-field">{t("Background")}<select value={section.tone} onChange={(e) => set({ tone: e.target.value as Section["tone"] })}><option value="plain">{t("Cream")}</option><option value="tint">{t("Soft tint")}</option><option value="brand">{t("Strong color")}</option></select></label>
      <label className="adm-field">{t("Space above and below")}<select value={section.space} onChange={(e) => set({ space: e.target.value as Section["space"] })}><option value="normal">{t("Normal")}</option><option value="small">{t("Small")}</option><option value="none">{t("None")}</option></select></label>
      <label className="adm-toggle"><input type="checkbox" checked={section.joined} onChange={(e) => set({ joined: e.target.checked })} />{t("Bring closer to the section above")}</label>
      {linkName}
    </>
  );
}

type EditorProps = { page: EditablePage; targets: LinkTarget[]; links: LinkMap; menu: MenuDoc; menuId: string; publish: boolean };

export default function PageEditor({ page: initial, targets, links, menu, menuId, publish }: EditorProps) {
  const { t } = useT();
  const draft = useDraft<PageDoc>(initial);
  const { doc, change, page } = draft;
  const [{ selection, panel, src }, setFocus] = useState<Focus>(nothing);
  const [place, setPlace] = useState<Place>({ side: "right", at: null });
  const [drag, setDrag] = useState<Drag>(null);
  const [adding, setAdding] = useState<{ block: Spot } | { section: number } | null>(null);
  const dragging = useRef<Drag>(null);

  const actions = useMemo<EditorActions>(() => ({
    change,
    // Selecting the same thing again shouldn't redraw the page.
    // An open settings panel follows along to the next block.
    select: (next) => setFocus((now) => (same(now.selection, next) ? now : { selection: next, panel: !!next && !!now.selection && now.panel })),
    settings: (next, clicked, at) => {
      // The panel opens on the side where it doesn't cover what is being changed.
      const box = next && (at ?? document.querySelector(`[data-${next.type}="${next.id}"]`))?.getBoundingClientRect();
      const onRight = !!box && box.width < window.innerWidth * 0.6 && box.left + box.width / 2 > window.innerWidth / 2;
      setPlace((now) => ({ ...now, side: onRight ? "left" : "right" }));
      setFocus({ selection: next, panel: true, src: clicked });
    },
    setDrag: (next) => { dragging.current = next; setDrag(next); },
    askBlock: (block) => setAdding({ block }),
    askSection: (section) => setAdding({ section }),
    drop: (to) => {
      const moved = dragging.current;
      dragging.current = null;
      setDrag(null);
      if (moved) change((d) => ("sectionIndex" in to ? moveSection(d, moved.id, to.sectionIndex) : moveBlock(d, moved.id, to)));
    },
  }), [change]);

  const block = selection?.type === "block" ? findBlock(doc, selection.id)?.block : undefined;
  const section = selection?.type === "section" ? doc.sections.find((s) => s.id === selection.id) : undefined;
  const parent = block && findBlock(doc, block.id)!.section;
  const isHome = page.key === mainKey;
  const slugIssue = isHome ? "" : slugProblem(doc.slug);
  const nameTaken = doc.sections.flatMap((s) => s.anchor || []).find((a, i, all) => all.indexOf(a) !== i);
  const problem = !doc.title.trim() ? t("Give this page a name. You’ll find it in the page settings.") : slugIssue ? `${t("The page address needs a change.")} ${t(slugIssue)}` : "";
  const dead = deadButtons(doc, links);
  const ref = page.key ?? page.id;
  const content = JSON.stringify(doc.sections);
  const waiting = targets.filter((p) => !p.live && p.ref !== ref && content.includes(`"page:${p.ref}`));
  const notices = [
    dead && (dead === 1 ? t("One button doesn’t open anything yet, so visitors won’t see it.") : t("{0} buttons don’t open anything yet, so visitors won’t see them.", dead)),
    waiting.length && t("Not published yet: {0}. The link appears once the page is live.", waiting.map((p) => p.title).join(", ")),
    nameTaken && t("Two sections share the link name “{0}”. Links will jump to the first one.", nameTaken),
  ].filter(Boolean) as string[];
  const inMenu = [...menu.items, menu.cta, ...menu.footer].some((i) => i.link.startsWith(`page:${ref}`));
  const navItems = (items: MenuItem[]) => items.flatMap((i) => { const href = resolveLink(i.link, links); return href ? [{ href, label: i.label }] : []; });
  const liveSlug = page.versions.length ? doc.slug : "";

  return (
    <LinksContext value={{ targets, pages: links }}>
      <ActionsContext value={actions}>
        <EditorFrame
          draft={draft} notices={notices} problem={problem} toolbar={<FormatBar />} liveUrl={`/${liveSlug}`} exitId={page.id} publishNow={publish}
          onSettings={() => (panel && !selection ? setFocus(nothing) : actions.settings(null))}
          afterPublish={!inMenu && !isHome && menuId && <Link className="adm-btn" href={`/admin/edit/${menuId}`}>{t("Add it to the menu")}</Link>}
        >
          <div className="adm-stage">
            <div className={`adm-canvas ${drag ? `is-dragging-${drag.type}` : ""}`} onClick={() => setFocus(nothing)}>
              <div {...themeProps}>
                <div inert className="adm-nav"><SiteNav items={navItems(menu.items)} cta={navItems([menu.cta])[0]} /></div>
                <Canvas doc={doc} selection={selection} drag={drag} pages={links} />
              </div>
            </div>
            <Tip />
            {panel && <Panel title={block ? t(blockTypes[block.type].label) : section ? t("Section") : t("Page settings")} place={place} onMove={(at) => setPlace((now) => ({ ...now, at }))} onClose={() => setFocus((now) => ({ selection: now.selection, panel: false }))}>
              {block ? (
                <>
                  {block.type === "register" && <p className="adm-notice">{t("The questions in this form are locked, because they have to match your Google Form.")}</p>}
                  <Fields key={`${block.id}${src ?? ""}`} hit={src} fields={blockTypes[block.type].fields} value={block.p} onChange={(path, value, key) => change((d) => updateBlock(d, block.id, path, value), key && `${block.id}.${key}`)} />
                  <button type="button" className="adm-btn adm-quiet adm-to-section" onClick={() => setFocus({ selection: { type: "section", id: parent!.id }, panel: true })}>{isFull(block) ? t("Section settings") : t("Columns and background")}</button>
                </>
              ) : section ? (
                <>
                  <SectionPane section={section} change={change} />
                </>
              ) : (
                <>
                  <label className="adm-field">{t("Page name")}<input value={doc.title} maxLength={200} onChange={(e) => change((d) => ({ ...d, title: e.target.value }), "title")} /><small>{t("Shown in the browser tab and when the link is shared.")}</small></label>
                  {isHome ? <p className="adm-hint">{t("This is the home page, so its address can’t change.")}</p> : (
                    <label className="adm-field">{t("Address")}<input value={doc.slug} maxLength={60} spellCheck={false} onChange={(e) => change((d) => ({ ...d, slug: e.target.value.trim() }), "slug")} />
                      {slugIssue ? <small className="adm-bad">{t(slugIssue)}</small> : <small>/{doc.slug}<br />{t("Changes when you publish. The old address will still bring people here.")}</small>}
                    </label>
                  )}
                  <label className="adm-field">{t("Short description")}<textarea rows={4} maxLength={400} value={doc.description} onChange={(e) => change((d) => ({ ...d, description: e.target.value }), "description")} /><small>{t("Shown in search results and link previews.")}</small></label>
                </>
              )}
            </Panel>}
          </div>
        </EditorFrame>
        {adding && ("block" in adding ? (
          <BlockPicker onClose={() => setAdding(null)} onPick={(type) => {
            const made = newBlock(type);
            change((d) => insertBlock(d, adding.block, made));
            // Text is typed on the page. Everything else starts with its settings.
            setFocus({ selection: { type: "block", id: made.id }, panel: type !== "text" && type !== "space" });
            setAdding(null);
          }} />
        ) : (
          <SectionPicker onClose={() => setAdding(null)} onPick={(choice) => {
            const made = choice === "hero" || choice === "banner" ? newSection("1", [newBlock(choice)]) : newSection(choice);
            change((d) => insertSection(d, adding.section, made));
            setFocus({ selection: { type: "section", id: made.id }, panel: false });
            setAdding(null);
          }} />
        ))}
      </ActionsContext>
    </LinksContext>
  );
}
