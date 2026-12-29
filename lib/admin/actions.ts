"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { slugProblem } from "@/lib/cms/links";
import { loadDoc, newBlock, normalizeMenu, storeDoc } from "@/lib/cms/schema";
import { siteTag } from "@/lib/cms/site";
import { mainKey, siteArea, type MenuDoc, type PageDoc } from "@/lib/cms/types";
import { getPage, listMedia, listPages } from "./data";
import { DbError, requireAdmin, rpc, supabase } from "./db";
import type { EditablePage, Media, Result } from "./types";

const messages: Record<string, string> = {
  debate_conflict: "This page was changed in another window.",
  debate_address_taken: "Another page already uses this address. Change the address and try again.",
  debate_nothing_to_publish: "There is nothing to publish yet.",
  debate_never_published: "This page has never been published, so there is nothing to go back to.",
  debate_not_scheduled: "This page is already live, so it can’t be unscheduled.",
  debate_not_found: "This registration couldn’t be found. Refresh the page and try again.",
};

/** Runs an action for a signed-in admin and turns database errors into plain sentences. */
async function run<T>(work: () => Promise<T>): Promise<Result<T>> {
  await requireAdmin();
  try {
    return { ok: true, data: await work() };
  } catch (error) {
    if (!(error instanceof DbError)) throw error;
    const code = Object.keys(messages).find((m) => error.message.includes(m));
    if (!code) console.error("Admin action failed:", error.message);
    return { ok: false, error: code ? messages[code] : "Something went wrong. Please try again.", conflict: code === "debate_conflict" };
  }
}

export async function signIn(_: string, form: FormData): Promise<string> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const { error } = await (await supabase()).auth.signInWithPassword({ email, password });
  if (error) return error.status === 400 ? "The email or password isn’t right." : "Sign-in isn’t working right now. Please try again in a moment.";
  redirect("/admin");
}

export async function signOut() {
  await (await supabase()).auth.signOut({ scope: "local" });
  redirect("/admin/login");
}

export const saveDraft = async (id: string, kind: "page" | "menu", doc: PageDoc | MenuDoc, rev: number) =>
  run(() => rpc<number>("debate_save_draft", { p_id: id, p_doc: kind === "menu" ? normalizeMenu(doc) : storeDoc(doc), p_rev: rev }));

export async function publish(id: string, rev: number, note: string, author: string, at: string | null): Promise<Result<EditablePage>> {
  return run(async () => {
    const page = await getPage(id);
    if (page?.kind === "page" && page.key !== mainKey) {
      const problem = slugProblem((page.doc as PageDoc).slug);
      if (problem) throw new DbError("debate_address_taken");
    }
    await rpc("debate_publish", { p_id: id, p_rev: rev, p_note: note.slice(0, 300), p_author: author.slice(0, 100), p_at: at });
    updateTag(siteTag);
    return (await getPage(id))!;
  });
}

export const reloadPage = async (id: string) => run(async () => (await getPage(id))!);

export const discardDraft = async (id: string, rev: number) =>
  run(async () => {
    await rpc("debate_discard_draft", { p_id: id, p_rev: rev });
    return (await getPage(id))!;
  });

export const cancelSchedule = async (id: string) =>
  run(async () => {
    await rpc("debate_cancel_schedule", { p_id: id });
    return (await getPage(id))!;
  });

export const getVersion = async (id: string, version: number, kind: "page" | "menu") =>
  run(async () => {
    const doc = await rpc("debate_get_version", { p_id: id, p_version: version });
    return kind === "menu" ? normalizeMenu(doc) : loadDoc(doc);
  });

export async function createPage(title: string, slug: string, copyOf?: string): Promise<Result<string>> {
  const problem = slugProblem(slug);
  if (!title.trim()) return { ok: false, error: "Type a name for this page." };
  if (problem) return { ok: false, error: problem };
  return run(async () => {
    const rows = await listPages();
    if (rows.some((r) => !r.archived && r.kind === "page" && [r.slug, r.liveSlug].some((s) => s?.toLowerCase() === slug.toLowerCase()))) {
      throw new DbError("debate_address_taken");
    }
    const source = copyOf ? (await getPage(copyOf))?.doc : undefined;
    const doc = source && "sections" in source ? source : {
      description: "",
      sections: [
        { columns: [[newBlock("hero", { style: "title", title: title.trim().replace(/[<>&]/g, "") })]] },
        { columns: [[newBlock("text")]], joined: true },
      ],
    };
    return rpc<string>("debate_create_page", { p_area: siteArea, p_doc: storeDoc({ ...doc, title: title.trim(), slug }) });
  });
}

export const setArchived = async (id: string, archived: boolean) =>
  run(async () => {
    await rpc("debate_set_archived", { p_id: id, p_archived: archived });
    updateTag(siteTag);
    return null;
  });

export const loadMedia = async (): Promise<Result<Media[]>> => run(listMedia);
export const hideMedia = async (id: string) => run(() => rpc<null>("debate_hide_media", { p_id: id }));

export const updateRegistration = async (id: string, status: string, notes: string) =>
  run(() => rpc<null>("debate_update_registration", { p_id: id, p_status: status, p_notes: notes.slice(0, 2000) }));
