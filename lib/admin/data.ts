import "server-only";
import { siteSlug } from "@/lib/cms/address";
import { loadDoc, normalizeDoc, normalizeMenu } from "@/lib/cms/schema";
import { seeds } from "@/lib/cms/seeds";
import { mainKey, pageName, siteArea, type LinkMap } from "@/lib/cms/types";
import { rpc } from "./db";
import type { EditablePage, LinkTarget, Media, PageRow } from "./types";

/** This site's pages. The database also holds SNT Debate's, which are edited there. */
export async function listPages(): Promise<PageRow[]> {
  const rows = (await rpc<PageRow[]>("debate_list_pages")).filter((r) => r.area === siteArea);
  if (!rows.some((r) => r.key === mainKey)) throw new Error("The Harvard pages are missing from the database");
  const short = (slug: string | null, key: string | null) => (slug === null ? null : key === mainKey ? "" : siteSlug(slug));
  return rows.map((r) => ({ ...r, slug: short(r.slug, r.key), liveSlug: short(r.liveSlug, r.key) }));
}

export async function getPage(id: string): Promise<EditablePage | null> {
  if (!/^[\da-f-]{36}$/i.test(id)) return null;
  const page = await rpc<EditablePage | null>("debate_get_page", { p_id: id });
  if (page?.area !== siteArea) return null;
  return { ...page, doc: page.kind === "menu" ? normalizeMenu(page.doc) : loadDoc(page.doc, page.key === mainKey) };
}

/** Addresses as they are on the site now. Pages that aren't published yet use their planned address. */
export const linkMap = (rows: PageRow[]): LinkMap =>
  Object.fromEntries(rows.filter((r) => r.kind === "page").flatMap((r) => {
    const slug = r.liveSlug ?? r.slug ?? "";
    return [[r.id, slug], ...(r.key ? [[r.key, slug]] : [])];
  }));

export async function linkTargets(rows: PageRow[]): Promise<LinkTarget[]> {
  const pages = rows.filter((r) => r.kind === "page" && !r.archived);
  const docs = await Promise.all(pages.map((r) => getPage(r.id)));
  return pages.map((r, i) => {
    const doc = docs[i]?.doc;
    return {
      ref: r.key ?? r.id, title: pageName(r), live: r.liveSlug !== null,
      anchors: doc && "sections" in doc ? doc.sections.flatMap((s) => s.anchor || []) : [],
    };
  });
}

/** Uploaded files first, then the pictures and videos the site started with. */
export async function listMedia(): Promise<Media[]> {
  const uploads = await rpc<Media[]>("debate_list_media");
  const builtIn = new Map<string, Media>();
  const walk = (value: unknown) => {
    if (typeof value !== "object" || value === null) return;
    const v = value as Record<string, unknown>;
    if (typeof v.src === "string" && !builtIn.has(v.src)) {
      const kind = v.src.endsWith(".mp4") ? "video" : "image";
      builtIn.set(v.src, {
        id: v.src, kind, src: v.src, builtIn: true, width: Number(v.w) || null, height: Number(v.h) || null,
        name: (typeof v.alt === "string" && v.alt) || v.src.split("/").pop()!.replace(/\.\w+$/, "").replaceAll("-", " "),
      });
    }
    Object.values(v).forEach(walk);
  };
  seeds.forEach((s) => walk(normalizeDoc(s.doc)));
  return [...uploads, ...builtIn.values()];
}
