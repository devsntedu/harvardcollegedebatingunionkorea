"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { reloadPage, saveDraft } from "@/lib/admin/actions";
import type { EditablePage } from "@/lib/admin/types";
import type { MenuDoc, PageDoc } from "@/lib/cms/types";

type Doc = PageDoc | MenuDoc;
export type SaveState = "saved" | "saving" | "unsaved" | "offline" | "conflict";

/**
 * The page being edited: undo history plus automatic saving of the draft.
 * Nothing here reaches visitors. That only happens through the Publish button.
 */
export function useDraft<T extends Doc>(initial: EditablePage) {
  const [page, setPage] = useState(initial);
  const [history, setHistory] = useState({ past: [] as T[], doc: initial.doc as T, future: [] as T[] });
  const [state, setState] = useState<SaveState>("saved");
  const live = useRef({ doc: initial.doc as T, saved: initial.doc as T, rev: initial.rev, key: "", at: 0, saving: null as Promise<boolean> | null });

  useEffect(() => { live.current.doc = history.doc; }, [history.doc]);

  /** Changes with the same key in quick succession, such as typing, become one undo step. */
  const change = useCallback((update: (doc: T) => T, key = "") => {
    const l = live.current;
    const now = Date.now();
    const merge = key !== "" && key === l.key && now - l.at < 2000;
    l.key = key;
    l.at = now;
    setHistory((h) => {
      const doc = update(h.doc);
      if (doc === h.doc) return h;
      return { past: merge ? h.past : [...h.past.slice(-99), h.doc], doc, future: [] };
    });
  }, []);
  const undo = useCallback(() => {
    live.current.key = "";
    setHistory((h) => (h.past.length ? { past: h.past.slice(0, -1), doc: h.past[h.past.length - 1], future: [h.doc, ...h.future] } : h));
  }, []);
  const redo = useCallback(() => {
    live.current.key = "";
    setHistory((h) => (h.future.length ? { past: [...h.past, h.doc], doc: h.future[0], future: h.future.slice(1) } : h));
  }, []);

  /** Saves until the server has the latest text. Resolves to false if it couldn't. */
  const flush = useCallback((): Promise<boolean> => {
    const l = live.current;
    l.saving ??= (async () => {
      while (l.saved !== l.doc) {
        const doc = l.doc;
        setState("saving");
        const result = await saveDraft(initial.id, initial.kind, doc, l.rev).catch(() => null);
        if (!result?.ok) {
          setState(result?.conflict ? "conflict" : "offline");
          return false;
        }
        l.rev = result.data;
        l.saved = doc;
        setPage((p) => ({ ...p, hasDraft: true, rev: result.data }));
      }
      setState("saved");
      return true;
    })().finally(() => { l.saving = null; });
    return l.saving;
  }, [initial.id, initial.kind]);

  useEffect(() => {
    if (history.doc === live.current.saved || state === "conflict") return;
    const timer = setTimeout(flush, state === "offline" ? 5000 : 1200);
    return () => clearTimeout(timer);
  }, [history.doc, state, flush]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (live.current.doc !== live.current.saved) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  /** Starts over from what the server has, for example after publishing. */
  const adopt = useCallback((next: EditablePage, keepHistory = false) => {
    const doc = next.doc as T;
    Object.assign(live.current, { doc, saved: doc, rev: next.rev, key: "" });
    setPage(next);
    setHistory((h) => ({ past: keepHistory ? h.past : [], doc, future: [] }));
    setState("saved");
  }, []);

  /** Settles a conflict by keeping this window's text. */
  const keepMine = useCallback(async () => {
    const result = await reloadPage(initial.id).catch(() => null);
    if (!result?.ok) return setState("offline");
    live.current.rev = result.data.rev;
    setState("unsaved");
    await flush();
  }, [initial.id, flush]);

  // Dirty the moment the text differs, before the timer starts a save.
  const dirty = history.doc !== live.current.saved; // eslint-disable-line react-hooks/refs
  return {
    page, doc: history.doc, change, undo, redo, flush, adopt, keepMine,
    canUndo: history.past.length > 0, canRedo: history.future.length > 0,
    state: state === "saved" && dirty ? ("unsaved" as const) : state,
  };
}
