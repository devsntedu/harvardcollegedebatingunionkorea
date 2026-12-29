"use client";

import { LangSwitch, useT } from "../i18n";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";
import { cancelSchedule, discardDraft, getVersion, publish, reloadPage } from "@/lib/admin/actions";
import type { EditablePage, Result } from "@/lib/admin/types";
import type { MenuDoc, PageDoc } from "@/lib/cms/types";
import { Dialog, Icon } from "../ui";
import Viewer, { DeviceSwitch, type Device } from "../Viewer";
import type { useDraft } from "./useDraft";

type Draft<T extends PageDoc | MenuDoc> = ReturnType<typeof useDraft<T>>;
const noChange = () => () => {};
const nameKey = "debate-admin-name";
const pad = (n: number) => String(n).padStart(2, "0");
const localInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const offline = { ok: false as const, error: "That didn’t work. Check your internet connection and try again." };

function PublishDialog<T extends PageDoc | MenuDoc>({ draft, notices, onClose, onDone }: { draft: Draft<T>; notices: string[]; onClose: () => void; onDone: (page: EditablePage, scheduled: string | null) => void }) {
  const { t, when } = useT();
  const [note, setNote] = useState("");
  const [name, setName] = useState(() => localStorage.getItem(nameKey) ?? "");
  const [later, setLater] = useState(false);
  const [at, setAt] = useState(() => localInput(new Date(Date.now() + 24 * 3600_000)));
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const waiting = draft.page.versions.find((v) => v.scheduled);

  const go = () => start(async () => {
    const time = later ? new Date(at) : null;
    if (time && !(time.getTime() > Date.now())) return setError("Choose a time in the future.");
    localStorage.setItem(nameKey, name);
    if (!(await draft.flush())) return setError("Your latest changes couldn’t be saved, so nothing was published. Close this window and try again.");
    // Saving may just have changed the draft number, so ask for the current one.
    const latest = await reloadPage(draft.page.id).catch(() => offline);
    const result: Result<EditablePage> = latest.ok ? await publish(draft.page.id, latest.data.rev, note, name, time?.toISOString() ?? null).catch(() => offline) : latest;
    if (!result.ok) return setError(result.error);
    onDone(result.data, time?.toISOString() ?? null);
  });

  return (
    <Dialog
      title={t("Publish")} onClose={onClose}
      footer={<><button type="button" className="adm-btn" onClick={onClose}>{t("Not yet")}</button><button type="button" className="adm-btn adm-primary" disabled={busy} onClick={go}>{busy ? t("Publishing…") : later ? t("Schedule|verb") : t("Publish now")}</button></>}
    >
      <div className="adm-form">
        {notices.map((n) => <p key={n} className="adm-notice">{n}</p>)}
        {waiting && <p className="adm-notice">{t("A version is set to go live {0}. This one will replace it.", when(waiting.publishAt))}</p>}
        <fieldset className="adm-choice">
          <legend>{t("When should visitors see it?")}</legend>
          <label><input type="radio" checked={!later} onChange={() => setLater(false)} />{t("Now")}</label>
          <label><input type="radio" checked={later} onChange={() => setLater(true)} />{t("At a time I choose")}</label>
        </fieldset>
        {later && <label className="adm-field">{t("Date and time")}<input type="datetime-local" value={at} min={localInput(new Date())} onChange={(e) => setAt(e.target.value)} /><small>{t("Your computer’s time zone. It can take a few minutes to appear.")}</small></label>}
        <label className="adm-field">{t("What did you change? (optional)")}<input value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} placeholder={t("New tournament dates")} /></label>
        <label className="adm-field">{t("Your name (optional)")}<input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} /><small>{t("Shown in the version history.")}</small></label>
        {error && <p className="adm-error" role="alert">{t(error)}</p>}
      </div>
    </Dialog>
  );
}

function OldVersion({ id, version, title, onClose, footer }: { id: string; version: number; title: string; onClose: () => void; footer: ReactNode }) {
  const [device, setDevice] = useState<Device>("desktop");
  return (
    <Dialog title={title} size="full" onClose={onClose} footer={footer}>
      <DeviceSwitch device={device} onChange={setDevice} />
      <Viewer src={`/admin/preview/${id}?v=${version}`} title={title} device={device} />
    </Dialog>
  );
}

type Props<T extends PageDoc | MenuDoc> = {
  draft: Draft<T>;
  /** Things worth fixing before publishing. */
  notices: string[];
  problem?: string;
  toolbar?: ReactNode;
  liveUrl: string;
  /** The page to show on the website screen afterwards. */
  exitId: string;
  /** Opens the publish window right away. */
  publishNow?: boolean;
  onSettings?: () => void;
  /** Shown after publishing, such as a way to add the page to the menu. */
  afterPublish?: ReactNode;
  children: ReactNode;
};

/** Top bar shared by the page and menu editors: undo, preview, history and publishing. */
export default function EditorFrame<T extends PageDoc | MenuDoc>({ draft, notices, problem, toolbar, liveUrl, exitId, publishNow = false, onSettings, afterPublish, children }: Props<T>) {
  const { t, when, nameOf } = useT();
  const { page, undo, redo, state } = draft;
  const [open, setOpen] = useState<"publish" | "discard" | null>(publishNow ? "publish" : null);
  const [history, setHistory] = useState(false);
  const historyButton = useRef<HTMLButtonElement>(null);
  const closeHistory = () => {
    setHistory(false);
    historyButton.current?.focus();
  };
  const [version, setVersion] = useState<number | null>(null);
  const [done, setDone] = useState<{ text: string; live: boolean; at?: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, start] = useTransition();
  const router = useRouter();
  const ready = useSyncExternalStore(noChange, () => true, () => false);
  // Which way the page is shown: being edited, or as visitors will see it.
  const [view, setView] = useState<"edit" | Device>("edit");
  const scroll = useRef(0);
  useLayoutEffect(() => { if (view === "edit") window.scrollTo({ top: scroll.current, behavior: "instant" }); }, [view]);
  const show = (next: "edit" | Device) => start(async () => {
    if (view === "edit") scroll.current = window.scrollY;
    if (next !== "edit" && view === "edit" && !(await draft.flush())) return;
    setView(next);
  });
  const exit = () => start(async () => {
    if (await draft.flush()) router.push(`/admin?page=${exitId}`);
    else setError("Your latest changes aren’t saved yet. Check your internet connection and try again.");
  });
  const waiting = page.versions.find((v) => v.scheduled);
  const live = page.versions.find((v) => !v.scheduled);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || document.querySelector("dialog[open]")) return;
      const key = e.key.toLowerCase();
      if (key === "s") return e.preventDefault();
      if ((e.target as Element).closest?.("input, textarea")) return;
      if (key === "z" || key === "y") {
        e.preventDefault();
        if (key === "y" || e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const settle = (work: () => Promise<Result<EditablePage>>, text: string) => start(async () => {
    const result = await work().catch(() => offline);
    if (!result.ok) return setError(result.error);
    draft.adopt(result.data);
    setError("");
    setOpen(null);
    setHistory(false);
    setDone({ text, live: false });
  });
  const restore = (n: number) => start(async () => {
    const result = await getVersion(page.id, n, page.kind).catch(() => offline);
    if (!result.ok) return setError(result.error);
    draft.change(() => result.data as T);
    setError("");
    setVersion(null);
    setHistory(false);
    setDone({ text: "The earlier version is back as a draft. Check it, then publish.", live: false });
  });

  const status = { saved: page.hasDraft || !live ? "Draft saved" : "Published", saving: "Saving…", unsaved: "Saving…", offline: "Not saved. Trying again…", conflict: "Not saved" }[state];
  const title = page.kind === "menu" ? t("Menu and footer") : nameOf({ ...page, title: (draft.doc as PageDoc).title });
  return (
    <div className="adm-editor">
      <header className="adm adm-top">
        <div className="adm-top-side">
          <button type="button" className="adm-btn" onClick={exit}><Icon name="back" />{t("Done")}</button>
          <div className="adm-top-title"><strong>{title}</strong><span className={`adm-state adm-state-${state}`} role="status">{t(status)}</span></div>
        </div>
        <div className="adm-switch" role="group" aria-label={t("How to show the page")}>
          <button type="button" aria-pressed={view === "edit"} onClick={() => show("edit")}><Icon name="pencil" /><span>{t("Edit")}</span></button>
          <button type="button" aria-pressed={view === "desktop"} onClick={() => show("desktop")}><Icon name="desktop" /><span>{t("Computer")}</span></button>
          <button type="button" aria-pressed={view === "phone"} onClick={() => show("phone")}><Icon name="phone" /><span>{t("Phone")}</span></button>
        </div>
        <div className="adm-top-side adm-top-end">
          <button type="button" className="adm-icon" title={t("Undo")} aria-label={t("Undo")} disabled={!draft.canUndo || view !== "edit"} onClick={undo}><Icon name="undo" /></button>
          <button type="button" className="adm-icon" title={t("Redo")} aria-label={t("Redo")} disabled={!draft.canRedo || view !== "edit"} onClick={redo}><Icon name="redo" /></button>
          <button ref={historyButton} type="button" className="adm-icon" title={t("Version history")} aria-label={t("Version history")} aria-expanded={history} aria-controls="adm-history" onClick={() => setHistory(!history)} onKeyDown={(e) => e.key === "Escape" && setHistory(false)}><Icon name="clock" /></button>
          {onSettings && <button type="button" className="adm-icon" title={t("Page settings")} aria-label={t("Page settings")} disabled={view !== "edit"} onClick={() => { setHistory(false); onSettings(); }}><Icon name="sliders" /></button>}
          <LangSwitch />
          <button type="button" className="adm-btn adm-primary" disabled={!page.hasDraft && state === "saved"} onClick={() => { setDone(null); setOpen("publish"); }}>{t("Publish")}</button>
        </div>
      </header>
      {/* Stays in place while closed, so it can slide both ways. Dates need the visitor's own clock. */}
      {ready && (
        <aside id="adm-history" className={`adm adm-history${history ? " is-open" : ""}`} aria-label={t("Version history")} inert={!history} onKeyDown={(e) => e.key === "Escape" && closeHistory()}>
          <header><h2>{t("Version history")}</h2><button type="button" className="adm-icon" aria-label={t("Close")} onClick={closeHistory}><Icon name="close" /></button></header>
          <div className="adm-history-body">
            {!page.versions.length && <p className="adm-empty">{t("This page hasn’t been published yet. Every time you publish, a copy is kept here.")}</p>}
            <ol className="adm-versions">
              {page.versions.map((v) => (
                <li key={v.version}>
                  <div><strong>{v.version === 1 && v.note === "Original" ? t("Original page") : when(v.publishAt)}</strong>
                    {v.scheduled ? <span className="adm-chip adm-chip-soon">{t("Scheduled")}</span> : v === live && <span className="adm-chip adm-chip-live">{t("Live")}</span>}
                    <p>{[v.author, v.note !== "Original" && v.note].filter(Boolean).join(": ")}</p></div>
                  <button type="button" className="adm-btn" onClick={() => { setError(""); setVersion(v.version); }}>{t("Look")}</button>
                </li>
              ))}
            </ol>
          </div>
          {page.hasDraft && page.versions.length > 0 && <footer><button type="button" className="adm-btn" onClick={() => setOpen("discard")}>{t("Discard unpublished changes")}</button></footer>}
        </aside>
      )}
      {view === "edit" && toolbar}
      {waiting && !done && (
        <div className="adm adm-strip">{t("A version goes live {0}.", when(waiting.publishAt))}
          <button type="button" className="adm-btn" disabled={busy} onClick={() => start(async () => { if (await draft.flush()) settle(() => cancelSchedule(page.id), "The schedule is cancelled. Your content is kept as a draft."); })}>{t("Cancel schedule")}</button>
        </div>
      )}
      {done && (
        <div className="adm adm-strip adm-strip-good" role="status">{t(done.text, done.at ? when(done.at) : "")}
          {done.live && <a className="adm-btn" href={liveUrl} target="_blank">{t("View page")}</a>}
          {done.live && afterPublish}
          <button type="button" className="adm-icon" aria-label={t("Close message")} onClick={() => setDone(null)}><Icon name="close" /></button>
        </div>
      )}
      {error && !open && version === null && <div className="adm adm-strip adm-strip-bad" role="alert">{t(error)}<button type="button" className="adm-icon" aria-label={t("Close message")} onClick={() => setError("")}><Icon name="close" /></button></div>}
      <div hidden={view !== "edit"}>{children}</div>
      {view !== "edit" && <div className="adm adm-preview-stage"><Viewer key={page.rev} src={`/admin/preview/${page.id}`} title={title} device={view} /></div>}

      {open === "publish" && ready && (problem ? (
        <Dialog title={t("Fix this first")} onClose={() => setOpen(null)} footer={<button type="button" className="adm-btn adm-primary" onClick={() => setOpen(null)}>{t("OK")}</button>}><p>{problem}</p></Dialog>
      ) : (
        <PublishDialog draft={draft} notices={notices} onClose={() => setOpen(null)} onDone={(next, at) => {
          draft.adopt(next);
          setOpen(null);
          setDone(at ? { text: "Scheduled for {0}.", live: false, at } : { text: "Published. Visitors can see it now.", live: true });
        }} />
      ))}
      {open === "discard" && (
        <Dialog title={t("Undo all unpublished changes?")} onClose={() => setOpen(null)} footer={<><button type="button" className="adm-btn" onClick={() => setOpen(null)}>{t("Keep my changes")}</button><button type="button" className="adm-btn adm-danger" disabled={busy} onClick={() => start(async () => {
          await draft.flush();
          const latest = await reloadPage(page.id).catch(() => offline);
          if (!latest.ok) return setError(latest.error);
          settle(() => discardDraft(page.id, latest.data.rev), "Your unpublished changes are gone.");
        })}>{t("Discard changes")}</button></>}>
          <p>{t("The page goes back to the last published version. You can’t get these unpublished changes back.")}</p>
          {error && <p className="adm-error" role="alert">{t(error)}</p>}
        </Dialog>
      )}
      {version !== null && (
        <OldVersion
          id={page.id} version={version} title={t("Version from {0}", when(page.versions.find((v) => v.version === version)!.publishAt))}
          onClose={() => setVersion(null)}
          footer={<>{error ? <span className="adm-error" role="alert">{t(error)}</span> : <span>{t("Restoring brings this back as a draft. Visitors see nothing until you publish.")}</span>}<button type="button" className="adm-btn adm-primary" disabled={busy} onClick={() => restore(version)}>{t("Restore this version")}</button></>}
        />
      )}
      {state === "conflict" && (
        <Dialog title={t("This page was changed in another window")} onClose={() => {}} footer={<>
          <button type="button" className="adm-btn" disabled={busy} onClick={() => start(async () => { const r = await reloadPage(page.id).catch(() => offline); if (r.ok) draft.adopt(r.data); else setError(r.error); })}>{t("Use the other version")}</button>
          <button type="button" className="adm-btn adm-primary" disabled={busy} onClick={() => start(draft.keepMine)}>{t("Keep what I have here")}</button>
        </>}>
          <p>{t("Someone saved changes to this page while you were working. Choose which one to keep. The other one will be replaced.")}</p>
          {error && <p className="adm-error" role="alert">{t(error)}</p>}
        </Dialog>
      )}
    </div>
  );
}
