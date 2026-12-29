import { siteSlug, storedRoot } from "./address";
import type { LinkMap } from "./types";

/** Turns a stored link into an address, or null when it is empty, unsafe, or its page isn't on the site. */
export function resolveLink(link: string, pages: LinkMap): string | null {
  const value = (link ?? "").trim();
  if (value.startsWith("page:")) {
    const [id, anchor] = value.slice(5).split("#");
    if (!Object.hasOwn(pages, id)) return null;
    return `/${pages[id]}${anchor ? `#${anchor}` : ""}`;
  }
  if (/^\/(?![/\\])\S*$/.test(value)) return `/${siteSlug(value.slice(1))}`;
  return /^(https?:\/\/[^\s]+|mailto:[^\s]+|tel:[^\s]+|#[\w-]+)$/i.test(value) ? value : null;
}

export const isExternal = (href: string) => /^https?:/i.test(href);

/** First parts of an address that the site itself needs. */
const reserved = ["admin", "api", "assets", "_next", "privacy", storedRoot];
/** The privacy notice isn't an editable page, because each registration records the version it agreed to. Written the way links are saved. */
export const privacyLink = `/${storedRoot}/privacy`;

/** Explains what is wrong with a page address, or returns "" when it is fine. */
export function slugProblem(slug: string) {
  if (!slug) return "Type an address for this page.";
  if (slug.length > 60) return "This address is too long.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/i.test(slug)) {
    return "Use only English letters, numbers and dashes, such as summer-camp.";
  }
  if (reserved.includes(slug.split("/")[0].toLowerCase())) {
    return "The site already uses this address. Try another one.";
  }
  return "";
}

export const toSlug = (text: string) =>
  text.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

export const newId = () => Math.random().toString(36).slice(2, 10);
