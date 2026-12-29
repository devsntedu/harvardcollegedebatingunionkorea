import { notFound } from "next/navigation";
import PreviewGuard from "@/components/admin/PreviewGuard";
import PageView from "@/components/cms/PageView";
import SiteShell from "@/components/cms/SiteShell";
import { getPage, linkMap, listPages } from "@/lib/admin/data";
import { requireAdmin, rpc } from "@/lib/admin/db";
import { loadDoc, normalizeMenu } from "@/lib/cms/schema";
import { mainKey, type MenuDoc, type PageDoc } from "@/lib/cms/types";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string }> };

/** A page or menu with its unpublished changes, or an earlier version (?v=3) or the live one (?v=live). Only admins can open this. */
export default async function PreviewPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const wanted = (await searchParams).v;
  const [page, rows] = await Promise.all([getPage(id), listPages()]);
  if (!page) notFound();
  const version = wanted === "live" ? page.versions.find((v) => !v.scheduled)?.version : Number(wanted);
  const raw = version ? await rpc("debate_get_version", { p_id: id, p_version: version }) : page.doc;
  // A menu is shown on the main page.
  const isMenu = page.kind === "menu";
  const otherId = rows.find((r) => isMenu ? r.key === mainKey : r.kind === "menu")?.id;
  const other = otherId ? await getPage(otherId) : null;
  const menu = isMenu ? normalizeMenu(raw) : (other?.doc as MenuDoc);
  const doc = isMenu ? (other?.doc as PageDoc) : loadDoc(raw, page.key === mainKey);
  const links = linkMap(rows);
  return (
    <SiteShell menu={menu} pages={links} trackIds={doc.sections.flatMap((s) => s.anchor || [])}>
      <PreviewGuard path={`/${links[isMenu ? mainKey : id]}`} />
      <PageView doc={doc} pages={links} />
    </SiteShell>
  );
}
