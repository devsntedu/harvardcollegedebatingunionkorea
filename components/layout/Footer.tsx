import Link from "next/link";
import { isExternal } from "@/lib/cms/links";
import { routes } from "@/lib/routes";

const isInstagram = (href: string) => /^https?:\/\/(www\.)?instagram\.com\//i.test(href);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="17.4" cy="6.6" r="1.3" fill="currentColor" stroke="none" />
  </svg>
);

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
              <a key={i} href={item.href} {...(isExternal(item.href) && { target: "_blank", rel: "noopener" })}>{isInstagram(item.href) && <InstagramIcon />}{item.label}</a>
            ),
          )}
        </nav>
      </div>
    </footer>
  );
}
