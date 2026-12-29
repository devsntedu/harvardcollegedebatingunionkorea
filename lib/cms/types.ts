/** The part of the shared database that belongs to this site. SNT Debate uses the others. */
export const siteArea = "harvard";
/** The page at / */
export const mainKey = "harvard";

export type Layout = "1" | "2" | "3" | "wide-left" | "wide-right" | "full";
export type Tone = "plain" | "tint" | "brand";
export type Space = "normal" | "small" | "none";

// Block content is described by lib/cms/schema.ts, which also fills in anything missing.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Props = Record<string, any>;
export type Block = { id: string; type: string; p: Props };
export type Section = {
  id: string;
  layout: Layout;
  tone: Tone;
  space: Space;
  /** Sits close to the section above, so the two read as one. */
  joined: boolean;
  /** Name used in links such as /korea-nationals#schedule */
  anchor: string;
  columns: Block[][];
};

export type PageDoc = { title: string; slug: string; description: string; sections: Section[] };
export type MenuItem = { id: string; label: string; link: string };
export type MenuDoc = { title: string; name: string; items: MenuItem[]; cta: MenuItem; footer: MenuItem[] };

export type Picture = { src: string; alt: string; w: number; h: number; focus?: string };
export type Clip = { src: string; poster: string };

/** Page id or built-in key → current address, for links written as "page:nationals#schedule". */
export type LinkMap = Record<string, string>;

/** The main page has a long browser title, so the admin site calls it this instead. */
export const pageName = (page: { key: string | null; title: string }) => (page.key === mainKey ? "Home page" : page.title);
export const columnCount: Record<Layout, number> = { "1": 1, "2": 2, "3": 3, "wide-left": 2, "wide-right": 2, full: 1 };
