import { requireAdmin } from "@/lib/admin/db";

// Needs the visitor's sign-in, so it can never be prepared in advance.
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return children;
}
