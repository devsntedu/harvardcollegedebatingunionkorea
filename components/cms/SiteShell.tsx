import type { ReactNode } from "react";
import Footer from "@/components/layout/Footer";
import SiteNav from "@/components/layout/SiteNav";
import { resolveLink } from "@/lib/cms/links";
import type { LinkMap, MenuDoc, MenuItem } from "@/lib/cms/types";
import { themeProps } from "./theme";

type Props = { menu: MenuDoc; pages: LinkMap; trackIds?: string[]; children: ReactNode };

/** Menu, footer and colors around every page. */
export default function SiteShell({ menu, pages, trackIds, children }: Props) {
  // Links to pages that aren't on the site are left out.
  const links = (items: MenuItem[]) =>
    items.flatMap(({ label, link }) => {
      const href = resolveLink(link, pages);
      return href && label ? [{ href, label }] : [];
    });
  return (
    <div {...themeProps}>
      <SiteNav
        items={links(menu.items)}
        cta={links([menu.cta])[0]}
        trackIds={trackIds}
      />
      <main id="main">{children}</main>
      <Footer items={links(menu.footer)} />
    </div>
  );
}
