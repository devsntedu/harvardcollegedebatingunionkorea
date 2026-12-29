import { notFound } from "next/navigation";
import MenuEditor from "@/components/admin/editor/MenuEditor";
import PageEditor from "@/components/admin/editor/PageEditor";
import { getPage, linkMap, linkTargets, listPages } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/admin/db";
import { normalizeMenu } from "@/lib/cms/schema";
import { mainKey } from "@/lib/cms/types";

export default async function EditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ publish?: string }> }) {
  await requireAdmin();
  const [page, rows] = await Promise.all([getPage((await params).id), listPages()]);
  if (!page) notFound();
  const targets = await linkTargets(rows);
  const links = linkMap(rows);
  // "Publish" on the website screen comes here with the publish window already open.
  const publish = (await searchParams).publish !== undefined && page.hasDraft;
  if (page.kind === "menu") return <MenuEditor homeId={rows.find((r) => r.key === mainKey)!.id} page={page} targets={targets} links={links} />;
  const menuRow = rows.find((r) => r.kind === "menu");
  const menu = menuRow ? await getPage(menuRow.id) : null;
  return <PageEditor publish={publish} page={page} targets={targets} links={links} menu={normalizeMenu(menu?.doc)} menuId={menuRow?.id ?? ""} />;
}
