import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import PageView from "@/components/cms/PageView";
import SiteShell from "@/components/cms/SiteShell";
import { pageMetadata } from "@/lib/cms/metadata";
import { getSite } from "@/lib/cms/site";

type Props = { params: Promise<{ slug?: string[] }> };

export const revalidate = 60;

export async function generateStaticParams() {
  const { pages } = await getSite();
  return pages.map((p) => ({ slug: p.doc.slug ? p.doc.slug.split("/") : [] }));
}

async function find(params: Props["params"]) {
  const site = await getSite();
  const slug = ((await params).slug ?? []).join("/");
  const page = site.pages.find((p) => p.doc.slug === slug);
  if (page) return { site, page };
  // Forgive capital letters (/Register), and follow pages whose address changed.
  const typed = slug.toLowerCase();
  const target =
    site.pages.find((p) => p.doc.slug.toLowerCase() === typed)?.doc.slug ??
    site.links[site.redirects.find((r) => r.slug.toLowerCase() === typed)?.id ?? ""];
  if (target === undefined) notFound();
  redirect(`/${target}`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { page } = await find(params);
  return pageMetadata(page.key, page.doc);
}

export default async function Page({ params }: Props) {
  const { site, page } = await find(params);
  return (
    <SiteShell
      menu={site.menu}
      pages={site.links}
      trackIds={page.doc.sections.flatMap((s) => s.anchor || [])}
    >
      <PageView doc={page.doc} pages={site.links} />
    </SiteShell>
  );
}
