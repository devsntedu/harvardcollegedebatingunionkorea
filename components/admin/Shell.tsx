"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { signOut } from "@/lib/admin/actions";
import { LangSwitch, useT } from "./i18n";
import { Icon } from "./ui";

const tabs = [["/admin", "Website", "desktop"], ["/admin/registrations", "Registrations", "inbox"]];

/** Sidebar and work area shared by the website and registrations screens. */
export default function Shell({ side, children, className = "" }: { side?: ReactNode; children: ReactNode; className?: string }) {
  const path = usePathname();
  const { t } = useT();
  return (
    <div className={`adm adm-shell ${className}`}>
      <aside className="adm-side">
        <Link href="/admin" className="adm-brand"><Image src="/assets/logo/word-orange.png" alt="SNT" width={1280} height={652} sizes="54px" /> Debate</Link>
        <nav className="adm-tabs" aria-label={t("Admin")}>
          {tabs.map(([href, label, icon]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined}><Icon name={icon} />{t(label)}</Link>)}
        </nav>
        <div className="adm-side-body">{side}</div>
        <div className="adm-side-foot">
          <LangSwitch />
          <form action={signOut}><button className="adm-btn adm-quiet">{t("Sign out")}</button></form>
        </div>
      </aside>
      <main id="main" className="adm-work">{children}</main>
    </div>
  );
}
