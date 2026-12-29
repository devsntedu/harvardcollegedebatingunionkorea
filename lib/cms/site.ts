import "server-only";
import { cache } from "react";
import { siteSlug } from "./address";
import { loadDoc, normalizeMenu } from "./schema";
import { seeds } from "./seeds";
import { mainKey, siteArea, type LinkMap, type MenuDoc, type PageDoc } from "./types";

export const siteTag = "debate-site";

export type SitePage = { id: string; key: string | null; doc: PageDoc };
export type Site = {
  pages: SitePage[];
  menu: MenuDoc;
  links: LinkMap;
  /** Earlier addresses → the page that used them. */
  redirects: { slug: string; id: string }[];
};

type Row = { id: string; seed_key: string | null; area: string; kind: "page" | "menu"; doc: unknown };

async function load(): Promise<{ pages: Row[]; redirects: Site["redirects"] }> {
  const builtIn = { pages: seeds.map((s) => ({ id: s.key, seed_key: s.key, area: siteArea, kind: s.kind, doc: s.doc })), redirects: [] };
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return builtIn;
  const response = await fetch(`${url}/rest/v1/rpc/debate_site`, {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
    body: "{}",
    // A minute is also the longest a scheduled page waits before it can appear.
    next: { tags: [siteTag], revalidate: 60 },
    signal: AbortSignal.timeout(10_000),
  });
  // Failing here keeps the last good copy of the page online instead of replacing it with old content.
  if (!response.ok) throw new Error(`Could not load the site content (status ${response.status})`);
  const data: { pages: Row[]; redirects: Site["redirects"] } = await response.json();
  // The database also holds the SNT Debate site's pages.
  const pages = data.pages.filter((r) => r.area === siteArea);
  return pages.length ? { ...data, pages } : builtIn;
}

/** Everything that is published right now. */
export const getSite = cache(async (): Promise<Site> => {
  const { pages: rows, redirects } = await load();
  const pages = rows.filter((r) => r.kind === "page").map((r) => ({ id: r.id, key: r.seed_key, doc: loadDoc(r.doc, r.seed_key === mainKey) }));
  const ids = new Set(pages.map((p) => p.id));
  return {
    pages,
    redirects: redirects.filter((r) => ids.has(r.id)).map((r) => ({ ...r, slug: siteSlug(r.slug) })),
    menu: normalizeMenu(rows.find((r) => r.kind === "menu")?.doc),
    links: Object.fromEntries(pages.flatMap((p) => [[p.id, p.doc.slug], ...(p.key ? [[p.key, p.doc.slug]] : [])])),
  };
});
