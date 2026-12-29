"use client";

import { useT } from "../i18n";
import { useState } from "react";
import { themeProps } from "@/components/cms/theme";
import Footer from "@/components/layout/Footer";
import SiteNav from "@/components/layout/SiteNav";
import type { EditablePage, LinkTarget } from "@/lib/admin/types";
import { newId, resolveLink } from "@/lib/cms/links";
import { mainKey, type LinkMap, type MenuDoc, type MenuItem } from "@/lib/cms/types";
import { Icon } from "../ui";
import { LinksContext } from "./context";
import EditorFrame from "./EditorFrame";
import LinkField from "./LinkField";
import { useDraft } from "./useDraft";
import "@/components/cms/home.css";
import "@/components/cms/harvard.css";
import "@/components/cms/cms.css";

type ListProps = { title: string; help: string; items: MenuItem[]; onChange: (items: MenuItem[], key?: string) => void; suggestions?: LinkTarget[] };

function LinkList({ title, help, items, onChange, suggestions = [] }: ListProps) {
  const { t } = useT();
  const [open, setOpen] = useState("");
  const full = items.length >= 12;
  const move = (i: number, to: number) => onChange(items.toSpliced(i, 1).toSpliced(to, 0, items[i]));
  const add = (label: string, link: string) => {
    const id = newId();
    onChange([...items, { id, label, link }]);
    if (!link) setOpen(id);
  };
  return (
    <section className="adm-card">
      <h2>{t(title)}</h2>
      <p>{t(help)}</p>
      <ul className="adm-items">
        {items.map((item, i) => (
          <li key={item.id} className={open === item.id ? "is-open" : undefined}>
            <div className="adm-item-head">
              <button type="button" className="adm-item-name" aria-expanded={open === item.id} onClick={() => setOpen(open === item.id ? "" : item.id)}>{item.label || t("Untitled link")}</button>
              <button type="button" className="adm-icon" title={t("Move up")} aria-label={t("Move {0} up", item.label)} disabled={!i} onClick={() => move(i, i - 1)}><Icon name="up" /></button>
              <button type="button" className="adm-icon" title={t("Move down")} aria-label={t("Move {0} down", item.label)} disabled={i === items.length - 1} onClick={() => move(i, i + 1)}><Icon name="down" /></button>
              <button type="button" className="adm-icon" title={t("Remove")} aria-label={t("Remove {0}", item.label)} onClick={() => onChange(items.toSpliced(i, 1))}><Icon name="trash" /></button>
            </div>
            {open === item.id && (
              <div className="adm-item-body">
                <label className="adm-field">{t("Name in the menu")}<input value={item.label} maxLength={80} onChange={(e) => onChange(items.with(i, { ...item, label: e.target.value }), `${item.id}.label`)} /></label>
                <LinkField label={t("Opens")} value={item.link} onChange={(link) => onChange(items.with(i, { ...item, link }), `${item.id}.link`)} />
              </div>
            )}
          </li>
        ))}
      </ul>
      <button type="button" className="adm-btn adm-add" disabled={full} onClick={() => add("", "")}><Icon name="plus" /> {t("Add a link")}</button>
      {suggestions.length > 0 && !full && (
        <div className="adm-suggest"><span>{t("Pages not in this menu:")}</span>{suggestions.map((p) => <button key={p.ref} type="button" className="adm-btn" onClick={() => add(p.title, `page:${p.ref}`)}><Icon name="plus" /> {p.title}</button>)}</div>
      )}
    </section>
  );
}

export default function MenuEditor({ page, homeId, targets, links }: { page: EditablePage; homeId: string; targets: LinkTarget[]; links: LinkMap }) {
  const { t } = useT();
  const draft = useDraft<MenuDoc>(page);
  const { doc, change } = draft;
  const shown = (items: MenuItem[]) => items.flatMap((i) => { const href = resolveLink(i.link, links); return href && i.label ? [{ href, label: i.label }] : []; });
  const all = [...doc.items, doc.cta, ...doc.footer];
  const broken = all.filter((i) => (i.label || i.link) && (!i.label || !resolveLink(i.link, links))).length;
  const hidden = targets.filter((p) => !p.live && all.some((i) => i.link.startsWith(`page:${p.ref}`)));
  const notices = [
    broken && (broken === 1 ? t("One link is missing a name or a place to go, so visitors won’t see it.") : t("{0} links are missing a name or a place to go, so visitors won’t see them.", broken)),
    hidden.length && t("Not published yet: {0}. The link appears once the page is live.", hidden.map((p) => p.title).join(", ")),
  ].filter(Boolean) as string[];
  const suggestions = targets.filter((p) => p.ref !== mainKey && !all.some((i) => i.link.startsWith(`page:${p.ref}`)));

  return (
    <LinksContext value={{ targets, pages: links }}>
      <EditorFrame draft={draft} notices={notices} liveUrl={"/"} exitId={homeId}>
        <div className="adm-menu-edit">
          <main id="main" className="adm adm-menu-forms">
            <LinkList title="Menu" help="The links at the top of every page." items={doc.items} suggestions={suggestions} onChange={(items, key) => change((d) => ({ ...d, items }), key)} />
            <section className="adm-card">
              <h2>{t("Menu button")}</h2>
              <p>{t("The colored button at the end of the menu.")}</p>
              <label className="adm-field">{t("Button text")}<input value={doc.cta.label} maxLength={80} onChange={(e) => change((d) => ({ ...d, cta: { ...d.cta, label: e.target.value } }), "cta")} /></label>
              <LinkField label={t("Opens")} value={doc.cta.link} onChange={(link) => change((d) => ({ ...d, cta: { ...d.cta, link } }), "cta-link")} />
            </section>
            <LinkList title="Footer" help="The links at the bottom of every page." items={doc.footer} onChange={(footer, key) => change((d) => ({ ...d, footer }), key)} />
          </main>
          <div className="adm-menu-view" inert>
            <div className="adm-canvas">
              <div {...themeProps}>
                <SiteNav items={shown(doc.items)} cta={shown([doc.cta])[0]} />
                <div className="adm adm-ghost"><i /><i /><i /><b /><b /><b /></div>
                <Footer items={shown(doc.footer)} />
              </div>
            </div>
          </div>
        </div>
      </EditorFrame>
    </LinksContext>
  );
}
