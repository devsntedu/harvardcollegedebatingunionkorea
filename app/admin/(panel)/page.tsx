import SiteManager from "@/components/admin/SiteManager";
import { listPages } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/admin/db";

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireAdmin();
  return <SiteManager rows={await listPages()} first={(await searchParams).page} />;
}
