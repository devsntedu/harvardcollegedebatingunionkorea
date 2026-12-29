import Registrations from "@/components/admin/Registrations";
import { requireAdmin, rpc } from "@/lib/admin/db";
import type { Registration } from "@/lib/admin/types";

export default async function RegistrationsPage() {
  await requireAdmin();
  return <Registrations initial={await rpc<Registration[]>("debate_list_registrations")} />;
}
