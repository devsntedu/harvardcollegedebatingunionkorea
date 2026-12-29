import Link from "next/link";
import { isExternal } from "@/lib/cms/links";
import { routes } from "@/lib/routes";

export default function Footer({ items }: { items: { href: string; label: string }[] }) {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-names">
          <Link className="brand" href={routes.home}>Harvard College Debating Union</Link>
          <span className="foot-partner">Korean Regional Partner SNT</span>
        </div>
        <nav aria-label="More links">
          {items.map((item, i) =>
            item.href.startsWith("/") ? (
              <Link key={i} href={item.href}>{item.label}</Link>
            ) : (
              <a key={i} href={item.href} {...(isExternal(item.href) && { target: "_blank", rel: "noopener" })}>{item.label}</a>
            ),
          )}
        </nav>
      </div>
    </footer>
  );
}
