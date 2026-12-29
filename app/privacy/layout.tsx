import type { Metadata } from "next";
import SiteShell from "@/components/cms/SiteShell";
import { pageMetadata } from "@/lib/cms/metadata";
import { getSite } from "@/lib/cms/site";

export const metadata: Metadata = pageMetadata(null, { title: "Privacy Notice", description: "" });
export const revalidate = 60;

// The notice isn't editable in the admin site: registrations record which version each person agreed to.
export default async function PrivacyLayout({ children }: { children: React.ReactNode }) {
  const { menu, links } = await getSite();
  return <SiteShell menu={menu} pages={links}>{children}</SiteShell>;
}
