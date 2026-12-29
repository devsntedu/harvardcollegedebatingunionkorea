"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { createPage, setArchived } from "@/lib/admin/actions";
import type { PageRow } from "@/lib/admin/types";
import { toSlug } from "@/lib/cms/links";
import { mainKey } from "@/lib/cms/types";
import { useT } from "./i18n";
import Shell from "./Shell";
import { Dialog, Icon, Menu } from "./ui";
import Viewer, { DeviceSwitch, type Device } from "./Viewer";

const noChange = () => () => {};

/** What visitors see now, and whether something newer is waiting. */
const stateOf = (row: PageRow) =>
  row.archived ? "off" : row.hasDraft && row.liveAt ? "draft" : row.scheduledAt ? "soon" : row.liveAt ? "live" : "new";
const stateNames = { off: "Off the site", draft: "Unpublished changes", soon: "Scheduled", live: "Live", new: "Not published" };

function NewPage({ copy, onClose }: { copy?: PageRow; onClose: () => void }) {
  const { t, nameOf } = useT();
  const router = useRouter();
  const [title, setTitle] = useState(copy ? t("{0} (copy)", nameOf(copy)) : "");
  const [typed, setTyped] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const slug = typed ?? toSlug(title);
  const create = () => start(async () => {
    const result = await createPage(title, slug, copy?.id);
    if (result.ok) router.push(`/admin/edit/${result.data}`);
    else setError(result.error);
  });
  return (
    <Dialog title={copy ? t("Copy this page") : t("New page")} onClose={onClose}>
      <form className="adm-form" onSubmit={(e) => { e.preventDefault(); create(); }}>
        <label className="adm-field">{t("Page name")}<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("Summer camp")} autoFocus required /></label>
        <label className="adm-field">{t("Address")}
          <input value={slug} onChange={(e) => setTyped(e.target.value)} spellCheck={false} />
          <small>{t("Use English letters, numbers and dashes. You can change this later.")}</small>
        </label>
        {error && <p className="adm-error" role="alert">{t(error)}</p>}
        <button className="adm-btn adm-primary" disabled={busy}>{busy ? t("Creating…") : t("Create page")}</button>
      </form>
    </Dialog>
  );
}

/** The whole site: pages on the left, and the chosen page as visitors see it on the right. */
export default function SiteManager({ rows, first }: { rows: PageRow[]; first?: string }) {
  const { t, when, nameOf } = useT();
  const router = useRouter();
  const pages = rows.filter((r) => r.kind === "page");
  const [id, setId] = useState(pages.some((r) => r.id === first) ? first! : pages.find((r) => r.key === mainKey)!.id);
  const [device, setDevice] = useState<Device>("desktop");
  const [live, setLive] = useState(false);
  const [dialog, setDialog] = useState<{ type: "new"; copy?: PageRow } | { type: "off"; row: PageRow } | null>(null);
  const [message, setMessage] = useState("");
  // On phones the list and the page take turns.
  const [viewing, setViewing] = useState(first !== undefined);
  const [busy, start] = useTransition();
  // Dates use the reader's own time zone, which the server doesn't know.
  const ready = useSyncExternalStore(noChange, () => true, () => false);
  const row = pages.find((r) => r.id === id) ?? pages[0];
  const state = stateOf(row);
  const compare = row.hasDraft && row.liveSlug !== null && !row.archived;

  const open = (next: string) => {
    setId(next);
    setLive(false);
    setMessage("");
    setViewing(true);
    window.history.replaceState(null, "", `/admin?page=${next}`);
  };
  useEffect(() => {
    // Sent by PreviewGuard when a link inside the page is clicked.
    const follow = (e: MessageEvent) => {
      if (e.origin !== location.origin || typeof e.data?.debateLink !== "string") return;
      const slug = e.data.debateLink.slice(1).toLowerCase();
      const target = rows.find((r) => r.kind === "page" && !r.archived && (r.liveSlug ?? r.slug ?? "").toLowerCase() === slug);
      if (target) open(target.id);
      else setMessage("That page can’t be edited here.");
    };
    window.addEventListener("message", follow);
    return () => window.removeEventListener("message", follow);
  }, [rows]);

  const toggle = (target: PageRow) => start(async () => {
    const result = await setArchived(target.id, !target.archived);
    setMessage(result.ok ? "" : result.error);
    setDialog(null);
    router.refresh();
  });

  const menu = rows.find((r) => r.kind === "menu");
  const side = (
      <section className="adm-tree">
        <div className="adm-tree-head">
          <h2>{t("Pages")}</h2>
          <button type="button" className="adm-icon" title={t("New page")} aria-label={t("New page")} onClick={() => setDialog({ type: "new" })}><Icon name="plus" /></button>
        </div>
        <ul>
          {pages.toSorted((a, b) => Number(a.archived) - Number(b.archived)).map((r) => {
            const s = stateOf(r);
            return (
              <li key={r.id}>
                <button type="button" className={r.archived ? "is-off" : undefined} aria-current={r.id === row.id ? "page" : undefined} onClick={() => open(r.id)}>
                  <Icon name="page" /><span>{nameOf(r)}</span>
                  {s !== "live" && <i className={`adm-dot adm-dot-${s}`} title={t(stateNames[s])}><span className="adm-sr">{t(stateNames[s])}</span></i>}
                </button>
              </li>
            );
          })}
          {menu && (
            <li><Link href={`/admin/edit/${menu.id}`}><Icon name="list" /><span>{t("Menu and footer")}</span>{menu.hasDraft && <i className="adm-dot adm-dot-draft" title={t("Unpublished changes")}><span className="adm-sr">{t("Unpublished changes")}</span></i>}</Link></li>
          )}
        </ul>
      </section>
  );

  return (
    <Shell side={side} className={viewing ? "is-viewing" : ""}>
      <header className="adm-view-head">
        <button type="button" className="adm-icon adm-only-phone" aria-label={t("All pages")} onClick={() => setViewing(false)}><Icon name="back" /></button>
        <div className="adm-view-title">
          <h1>{nameOf(row)}</h1>
          <p><span className={`adm-chip adm-chip-${state}`}>{t(stateNames[state])}</span><span className="adm-view-url">/{row.liveSlug ?? row.slug}</span></p>
        </div>
        <DeviceSwitch device={device} onChange={setDevice} />
        <Menu label={t("More")} items={[
          !row.archived && row.liveSlug !== null && { icon: "external", label: t("Open the live page"), href: `/${row.liveSlug}` },
          { icon: "copy", label: t("Copy this page"), run: () => setDialog({ type: "new", copy: row }) },
          row.key !== mainKey && row.liveSlug !== null && (row.archived
            ? { icon: "undo", label: t("Put back on the site"), run: () => toggle(row) }
            : { icon: "eye-off", label: t("Take off the site"), run: () => setDialog({ type: "off", row }) }),
        ]} />
        <Link className="adm-btn adm-primary adm-edit-btn" href={`/admin/edit/${row.id}`}><Icon name="pencil" />{t("Edit page")}</Link>
      </header>
      {message && <p className="adm-note adm-note-bad" role="alert">{t(message)}<button type="button" className="adm-icon" aria-label={t("Close message")} onClick={() => setMessage("")}><Icon name="close" /></button></p>}
      {row.scheduledAt && !row.archived && <p className="adm-note">{t("A new version goes live {0}.", ready ? when(row.scheduledAt) : "")}</p>}
      {compare && (
        <div className="adm-note">
          <span>{live ? t("This is what visitors see now.") : t("These changes aren’t live yet.")}</span>
          <div className="adm-switch" role="group" aria-label={t("Which version to show")}>
            <button type="button" aria-pressed={!live} onClick={() => setLive(false)}>{t("Your changes")}</button>
            <button type="button" aria-pressed={live} onClick={() => setLive(true)}>{t("Live now")}</button>
          </div>
          <Link className="adm-btn" href={`/admin/edit/${row.id}?publish=1`}>{t("Publish")}</Link>
        </div>
      )}
      <Viewer src={`/admin/preview/${row.id}${live && compare ? "?v=live" : ""}`} title={nameOf(row)} device={device} />

      {dialog?.type === "new" && <NewPage copy={dialog.copy} onClose={() => setDialog(null)} />}
      {dialog?.type === "off" && (
        <Dialog
          title={t("Take “{0}” off the site?", nameOf(dialog.row))}
          onClose={() => setDialog(null)}
          footer={<><button type="button" className="adm-btn" onClick={() => setDialog(null)}>{t("Keep it")}</button><button type="button" className="adm-btn adm-danger" disabled={busy} onClick={() => toggle(dialog.row)}>{t("Take off the site")}</button></>}
        >
          <p>{t("Visitors won’t be able to open this page, and links to it will disappear. Nothing is deleted, so you can put it back at any time.")}</p>
        </Dialog>
      )}
    </Shell>
  );
}
