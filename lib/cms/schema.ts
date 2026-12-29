import { cleanHtml } from "./richtext";
import { siteSlug, storedSlug } from "./address";
import { newId, resolveLink } from "./links";
import { columnCount, type Block, type Layout, type MenuDoc, type MenuItem, type PageDoc, type Props, type Section, type Space, type Tone } from "./types";

/**
 * What each block contains. The editor builds its settings from this list, and normalizeDoc uses it
 * to repair or fill in saved content. "line" and "rich" text is typed straight onto the page.
 */
export type Field = {
  k: string;
  label: string;
  t: "line" | "rich" | "plain" | "area" | "number" | "select" | "toggle" | "image" | "video" | "file" | "link" | "list";
  d?: unknown;
  options?: [value: string, label: string][];
  help?: string;
  /** Show this setting only when another one has one of these values. */
  when?: [key: string, values: string[]];
  /** For lists: what one entry contains and is called. */
  item?: Field[];
  itemName?: string;
  /** For lists whose entries can be edited but not added, moved or removed. */
  fixed?: boolean;
  max?: number;
};

export type BlockType = {
  label: string;
  group: "Basics" | "Banners" | "Pictures and video" | "Information" | "Debate";
  about: string;
  fields: Field[];
  /** Runs edge to edge instead of sitting in columns. */
  full?: (p: Props) => boolean;
};

const line = (k: string, label: string, d = ""): Field => ({ k, label, t: "line", d });
const rich = (k: string, label: string, d = ""): Field => ({ k, label, t: "rich", d });
const plain = (k: string, label: string, extra: Partial<Field> = {}): Field => ({ k, label, t: "plain", d: "", ...extra });
const toggle = (k: string, label: string, extra: Partial<Field> = {}): Field => ({ k, label, t: "toggle", d: false, ...extra });
const image = (k: string, label: string, extra: Partial<Field> = {}): Field => ({ k, label, t: "image", d: null, ...extra });
const video = (k: string, label: string, extra: Partial<Field> = {}): Field => ({ k, label, t: "video", d: null, ...extra });
const link = (k: string, label: string): Field => ({ k, label, t: "link", d: "" });
const choose = (k: string, label: string, options: [string, string][], extra: Partial<Field> = {}): Field =>
  ({ k, label, t: "select", options, d: options[0][0], ...extra });
const list = (k: string, label: string, itemName: string, item: Field[], extra: Partial<Field> = {}): Field =>
  ({ k, label, t: "list", item, itemName, d: [], ...extra });

const buttons = (d: Props[] = [], extra: Partial<Field> = {}) =>
  list("buttons", "Buttons", "button", [
    line("label", "Button text", "Button"),
    link("link", "Opens"),
    choose("style", "Style", [["solid", "Filled"], ["line", "Outline"], ["light", "White"], ["text", "Text with arrow"]]),
  ], { d, max: 4, ...extra });

export const ratios: [string, string][] = [
  ["auto", "Original shape"], ["1 / 1", "Square"], ["4 / 3", "Landscape"], ["3 / 2", "Wide landscape"],
  ["16 / 9", "Widescreen"], ["3 / 4", "Portrait"], ["4 / 5", "Short portrait"], ["2 / 3", "Tall portrait"],
];
const icons: [string, string][] = [
  ["", "No icon"], ["team", "People"], ["book", "Book"], ["medal", "Medal"], ["foundation", "Building blocks"],
  ["brain", "Thinking"], ["shield", "Shield"], ["trophy", "Trophy"],
];
const facts = (extra: Partial<Field> = {}) =>
  list("facts", "Short facts", "fact", [line("label", "Name", "Name"), line("text", "Detail", "Detail")], extra);

export const blockTypes: Record<string, BlockType> = {
  text: {
    label: "Text", group: "Basics", about: "Headings, paragraphs and lists",
    fields: [
      choose("size", "Text size", [["normal", "Normal"], ["lead", "Large"], ["small", "Small print"]]),
      choose("align", "Line up", [["left", "Left"], ["center", "Center"]]),
      choose("list", "List style", [["lines", "Lines between items"], ["bullets", "Bullets"]]),
      rich("html", "Text", "<h2>Heading</h2><p>Write something here.</p>"),
    ],
  },
  buttons: {
    label: "Buttons", group: "Basics", about: "One or more buttons",
    fields: [choose("align", "Line up", [["left", "Left"], ["center", "Center"], ["right", "Right"]]), buttons([{ label: "Button", style: "solid" }])],
  },
  space: {
    label: "Space or line", group: "Basics", about: "Extra room between blocks",
    fields: [choose("size", "Size", [["m", "Medium"], ["s", "Small"], ["l", "Large"]]), toggle("line", "Show a line")],
  },
  hero: {
    label: "Hero", group: "Banners", about: "The big opening at the top of a page", full: () => true,
    fields: [
      choose("style", "Style", [["cover", "Photo behind the words"], ["split", "Photo beside the words"], ["video", "Video under the words"], ["title", "Words only"]]),
      image("image", "Photo", { when: ["style", ["cover", "split"]] }),
      toggle("logos", "Show the SNT and Harvard logos above the title", { d: true, when: ["style", ["cover"]] }),
      image("logo", "Logo above the title", { when: ["style", ["title"]] }),
      video("video", "Video", { when: ["style", ["video"]] }),
      line("kicker", "Small line above the title"),
      line("title", "Title", "Page title"),
      line("lead", "Highlighted line"),
      rich("text", "Text"),
      buttons(),
      plain("bubble1", "First speech bubble", { when: ["style", ["split"]], help: "Leave empty to hide it." }),
      plain("bubble2", "Second speech bubble", { when: ["style", ["split"]], help: "Leave empty to hide it." }),
      toggle("dock", "Keep the first button at the bottom of phone screens", { when: ["style", ["video"]] }),
    ],
  },
  banner: {
    label: "Closing banner", group: "Banners", about: "A strong ending with a button", full: (p) => p.style === "video",
    fields: [
      choose("style", "Style", [["card", "Soft card with a photo"], ["panel", "Solid color box"], ["video", "Video behind the words"]]),
      image("image", "Photo", { when: ["style", ["card"]] }),
      video("video", "Video", { when: ["style", ["video"]] }),
      line("title", "Title", "Ready to start?"),
      rich("html", "Text", "<p>Tell visitors what to do next.</p>"),
      line("highlight", "Highlighted line"),
      facts({ when: ["style", ["panel"]] }),
      buttons([{ label: "Get started", style: "solid" }]),
      line("fine", "Small print"),
    ],
  },
  doors: {
    label: "Picture links", group: "Banners", about: "Large pictures that open other pages",
    fields: [
      choose("style", "Size", [["big", "Large, side by side"], ["small", "Small, in a list"]]),
      list("items", "Links", "link", [
        link("link", "Opens"),
        image("image", "Photo"),
        video("video", "Moving background instead of a photo"),
        line("title", "Title", "Title"), line("text", "Text", "Short text"), line("extra", "Extra line"), line("label", "Button text", "See more"),
        toggle("crop", "Keep the photo above the words"),
      ], { d: [{}, {}], max: 6 }),
    ],
  },
  image: {
    label: "Image", group: "Pictures and video", about: "One picture",
    fields: [image("image", "Picture"), choose("ratio", "Shape", ratios), link("link", "Opens when clicked"), line("caption", "Caption")],
  },
  imagetext: {
    label: "Image with text", group: "Pictures and video", about: "Pictures beside words",
    fields: [
      choose("side", "Picture side", [["left", "Left"], ["right", "Right"]]),
      choose("balance", "Style", [["equal", "Equal halves"], ["photo", "Large photo, large heading"]]),
      choose("ratio", "Picture shape", ratios.slice(1)),
      list("images", "Pictures", "picture", [image("image", "Picture")], { d: [{}], max: 4 }),
      rich("html", "Text", "<h2>Heading</h2><p>Write something here.</p>"),
      buttons(),
      rich("box", "Shaded box"),
      facts(),
      line("fine", "Small print"),
    ],
  },
  gallery: {
    label: "Gallery", group: "Pictures and video", about: "Several pictures together",
    fields: [
      choose("layout", "Layout", [["3", "3 in a row"], ["2", "2 in a row"], ["4", "4 in a row"], ["mosaic", "One tall, others beside it"]]),
      choose("ratio", "Picture shape", ratios.slice(1), { d: "4 / 3" }),
      list("images", "Pictures", "picture", [image("image", "Picture")], { d: [{}, {}, {}], max: 40 }),
    ],
  },
  video: {
    label: "Video", group: "Pictures and video", about: "A video or YouTube link",
    fields: [
      plain("youtube", "YouTube link", { help: "Paste the address of a YouTube video, or choose a video below." }),
      video("video", "Video"),
      choose("mode", "Plays", [["player", "When clicked, with sound"], ["loop", "By itself, silent and looping"]]),
      choose("ratio", "Shape", ratios.slice(1), { d: "16 / 9" }),
      line("caption", "Caption"),
    ],
  },
  logos: {
    label: "Logos with text", group: "Pictures and video", about: "Partner logos beside a statement",
    fields: [list("images", "Logos", "logo", [image("image", "Logo")], { d: [{}], max: 6 }), rich("html", "Text", "<p>Write something here.</p>")],
  },
  cards: {
    label: "Cards", group: "Information", about: "Short pieces of information side by side",
    fields: [
      choose("style", "Style", [["boxes", "Boxes"], ["plain", "No boxes"], ["icons", "With icons"]]),
      choose("cols", "Cards in a row", [["3", "3"], ["2", "2"], ["4", "4"], ["1", "1"]]),
      list("items", "Cards", "card", [
        choose("tone", "Color", [["white", "White"], ["dark", "Dark"], ["alert", "Red, for important notices"]]),
        toggle("wide", "Fill the whole row"),
        choose("icon", "Icon", icons, { d: "" }),
        line("title", "Title", "Title"), line("big", "Large text"), rich("html", "Text", "<p>Short text</p>"),
      ], { d: [{}, {}, {}], max: 24 }),
    ],
  },
  numbers: {
    label: "Big numbers", group: "Information", about: "Results that count up",
    fields: [
      choose("style", "Layout", [["columns", "Side by side"], ["rows", "One per row"]]),
      list("items", "Numbers", "number", [
        { k: "value", label: "Number", t: "number", d: 10 }, plain("suffix", "After the number", { help: "Such as + or %" }),
        line("label", "Label", "What it counts"), line("note", "Note"),
      ], { d: [{}, {}, {}], max: 8 }),
    ],
  },
  steps: {
    label: "Steps", group: "Information", about: "A numbered or dated list",
    fields: [
      choose("style", "Style", [["cards", "Cards in a row|steps"], ["list", "Large list"], ["two", "Two columns"], ["days", "Dates and activities"]]),
      list("items", "Steps", "step", [line("date", "Date"), line("title", "Title", "Step"), line("text", "Text")], { d: [{}, {}, {}], max: 30 }),
    ],
  },
  timeline: {
    label: "Timeline", group: "Information", about: "Key dates along a line",
    fields: [list("items", "Dates", "date", [
      toggle("key", "Highlight this date"), line("date", "Date", "January 1"), line("title", "Title", "What happens"), line("note", "Note"),
    ], { d: [{}, {}, {}], max: 8 })],
  },
  schedule: {
    label: "Schedule", group: "Information", about: "A timetable for one or more days",
    fields: [list("days", "Days", "day", [
      line("name", "Day", "Day 1"), line("date", "Date", "Saturday"),
      list("events", "Events", "event", [line("time", "Time", "9:00AM"), line("title", "Title", "Event"), line("text", "Text")], { d: [{}, {}], max: 30 }),
    ], { d: [{}, {}], max: 10 })],
  },
  prices: {
    label: "Price list", group: "Information", about: "Classes with prices and details",
    fields: [list("items", "Items", "item", [
      line("title", "Title", "Class name"), line("price", "Price", "₩100,000"), line("priceNote", "Price note"),
      line("price2", "Second price"), line("price2Note", "Second price note"),
      facts(), line("lead", "Introduction"), rich("html", "Details", "<ul><li>What is included</li></ul>"), rich("note", "Shaded note"),
      list("images", "Sample pictures", "picture", [image("image", "Picture")], { max: 8 }), line("fine", "Small print"),
    ], { d: [{}], max: 12 })],
  },
  faq: {
    label: "Fold-out questions", group: "Information", about: "Questions that open to show answers",
    fields: [list("items", "Questions", "question", [line("title", "Question", "Question?"), rich("html", "Answer", "<p>Answer</p>")], { d: [{}, {}, {}], max: 40 })],
  },
  file: {
    label: "Document", group: "Information", about: "A PDF visitors can open",
    fields: [{ k: "file", label: "PDF", t: "file", d: null }, line("title", "Title", "Document name"), line("text", "Text")],
  },
  coaches: {
    label: "Coaches", group: "Debate", about: "Coach photos and careers",
    fields: [
      choose("style", "Size", [["large", "Large, with full introduction"], ["compact", "Compact"]]),
      list("items", "Coaches", "coach", [
        image("image", "Photo"), line("name", "Name", "Coach name"), line("role", "Role", "Coach"),
        rich("html", "Career", "<ul><li>Achievement</li></ul>"), line("bioLabel", "Fold-out title"), rich("bio", "Fold-out introduction"),
      ], { d: [{}, {}], max: 12 }),
    ],
  },
  curriculum: {
    label: "Curriculum", group: "Debate", about: "Sessions grouped into colored stages",
    fields: [list("items", "Stages", "stage", [
      choose("color", "Color", [["peach", "Peach"], ["blue", "Blue"], ["green", "Green"], ["yellow", "Yellow"]]),
      choose("icon", "Icon", icons, { d: "foundation" }),
      line("range", "Sessions", "Sessions 1–3"), line("title", "Title", "Stage title"),
      list("sessions", "Sessions", "session", [line("title", "Title", "Strategy"), line("theme", "Theme", "Theme"), line("text", "Text", "Description")], { d: [{}, {}], max: 20 }),
    ], { d: [{}, {}], max: 8 })],
  },
  register: {
    label: "Korea Nationals registration", group: "Debate", about: "The registration form with its guide",
    fields: [
      rich("aside", "Guide beside the form", "<h2>How registration works</h2><ol><li>First step</li></ol>"),
      facts(),
      line("fine", "Small print"),
    ],
  },
  guide: {
    label: "Rulebook", group: "Debate", about: "Long documents with a contents list",
    fields: [
      line("intro", "Introduction"),
      list("chapters", "Chapters", "chapter", [
        line("title", "Title", "Chapter title"),
        list("sections", "Sections", "section", [line("title", "Title", "Section title"), rich("html", "Text", "<p>Write something here.</p>")], { d: [{}], max: 40 }),
      ], { d: [{}], max: 20 }),
      line("closing", "Closing note"),
    ],
  },
};

export const isFull = (block: Block) => blockTypes[block.type]?.full?.(block.p) ?? false;

export const visible = (field: Field, p: Props) => !field.when || field.when[1].includes(p[field.when[0]]);

const mediaHost = process.env.NEXT_PUBLIC_DEBATE_MEDIA_URL ?? "https://sntenglish-public.s3.ap-southeast-2.amazonaws.com";
/** Pictures may only come from this site or its own storage. */
export const isOwnMedia = (src: unknown): src is string =>
  typeof src === "string" && (/^\/assets\/[\w./-]+$/.test(src) || src.startsWith(`${mediaHost}/debate/`)) && !src.includes("..");

const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : "");
const isObject = (value: unknown): value is Props => typeof value === "object" && value !== null && !Array.isArray(value);
const pick = <T extends string>(value: unknown, allowed: readonly T[]): T => (allowed.includes(value as T) ? (value as T) : allowed[0]);

// `fresh` fills a new block with sample text. Saved content keeps its empty spots empty.
function normalizeValue(field: Field, value: unknown, fresh: boolean): unknown {
  const v = value === undefined && (fresh || ["select", "number", "toggle"].includes(field.t)) ? field.d : value;
  switch (field.t) {
    case "line": return cleanHtml(text(v, 5000), true);
    case "rich": return cleanHtml(text(v, 60000));
    case "plain": case "area": return text(v, 3000);
    case "link": return text(v, 1000).trim();
    case "number": return Math.min(Math.max(Math.round(Number(v) || 0), 0), 9_999_999);
    case "toggle": return v === true;
    case "select": return field.options!.some(([o]) => o === v) ? v : field.d;
    case "image":
      return isObject(v) && isOwnMedia(v.src)
        ? { src: v.src, alt: text(v.alt, 300), w: Number(v.w) || 1600, h: Number(v.h) || 1200, focus: /^\d{1,3}% \d{1,3}%$/.test(v.focus) ? v.focus : "50% 50%" }
        : null;
    case "video": return isObject(v) && isOwnMedia(v.src) ? { src: v.src, poster: isOwnMedia(v.poster) ? v.poster : "" } : null;
    case "file": return isObject(v) && isOwnMedia(v.src) ? { src: v.src, name: text(v.name, 200) } : null;
    case "list": return (Array.isArray(v) ? v : []).filter(isObject).slice(0, field.max).map((x) => normalizeProps(field.item!, x, fresh));
  }
}

export const normalizeProps = (fields: Field[], p: Props, fresh = false): Props =>
  Object.fromEntries(fields.map((f) => [f.k, normalizeValue(f, p[f.k], fresh)]));

export const newBlock = (type: string, p: Props = {}): Block => ({ id: newId(), type, p: normalizeProps(blockTypes[type].fields, p, true) });

const layouts = Object.keys(columnCount) as Layout[];
const idOf = (value: unknown, seen: Set<string>) => {
  const id = typeof value === "string" && /^[\w-]{1,40}$/.test(value) && !seen.has(value) ? value : newId();
  seen.add(id);
  return id;
};

/** Makes saved content safe to show: fills gaps, drops anything unknown. */
export function normalizeDoc(raw: unknown): PageDoc {
  const doc = isObject(raw) ? raw : {};
  const seen = new Set<string>();
  const sections = (Array.isArray(doc.sections) ? doc.sections : []).filter(isObject).map((s): Section => {
    const layout = pick(s.layout, layouts);
    const columns = (Array.isArray(s.columns) ? s.columns : []).map((column: unknown) =>
      (Array.isArray(column) ? column : [])
        .filter((b) => isObject(b) && Object.hasOwn(blockTypes, b.type))
        .map((b): Block => ({ id: idOf(b.id, seen), type: b.type, p: normalizeProps(blockTypes[b.type].fields, isObject(b.p) ? b.p : {}) })),
    );
    while (columns.length < columnCount[layout]) columns.push([]);
    // Fewer columns than before: keep the content by moving it into the last one.
    const extra = columns.splice(columnCount[layout]);
    columns[columns.length - 1].push(...extra.flat());
    return {
      id: idOf(s.id, seen), layout, columns,
      tone: pick<Tone>(s.tone, ["plain", "tint", "brand"]),
      space: pick<Space>(s.space, ["normal", "small", "none"]),
      joined: s.joined === true,
      anchor: /^[\w-]{1,60}$/.test(s.anchor) ? s.anchor : "",
    };
  });
  return { title: text(doc.title, 200), slug: text(doc.slug, 100), description: text(doc.description, 400), sections };
}

/** A saved page, with the address it has on this site. */
export function loadDoc(raw: unknown, isMain = false): PageDoc {
  const doc = normalizeDoc(raw);
  return { ...doc, slug: isMain ? "" : siteSlug(doc.slug) };
}

/** A page the way it is saved. */
export function storeDoc(raw: unknown): PageDoc {
  const doc = normalizeDoc(raw);
  return { ...doc, slug: storedSlug(doc.slug) };
}

export function normalizeMenu(raw: unknown): MenuDoc {
  const doc = isObject(raw) ? raw : {};
  const seen = new Set<string>();
  const item = (value: unknown): MenuItem => {
    const v = isObject(value) ? value : {};
    return { id: idOf(v.id, seen), label: text(v.label, 80), link: text(v.link, 1000).trim() };
  };
  const items = (value: unknown) => (Array.isArray(value) ? value : []).slice(0, 12).map(item);
  return { title: text(doc.title, 100), name: text(doc.name, 40), items: items(doc.items), cta: item(doc.cta), footer: items(doc.footer) };
}

/** A link that points at something, even if that page isn't published yet. */
export const linkLooksValid = (link: string) => link.startsWith("page:") || resolveLink(link, {}) !== null;
