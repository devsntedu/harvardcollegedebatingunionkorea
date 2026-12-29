import { isFull, newBlock } from "@/lib/cms/schema";
import { columnCount, type Block, type Layout, type PageDoc, type Section } from "@/lib/cms/types";
import { newId } from "@/lib/cms/links";

/** Changes one value inside nested content, copying only what it touches. */
export function setIn<T>(target: T, path: (string | number)[], value: unknown): T {
  if (!path.length) return value as T;
  const [key, ...rest] = path;
  const copy = (Array.isArray(target) ? [...target] : { ...target }) as Record<string | number, unknown>;
  copy[key] = setIn(copy[key], rest, value);
  return copy as T;
}
export const toPath = (path: string) => path.split(".").map((p) => (/^\d+$/.test(p) ? Number(p) : p));

export const newSection = (layout: Layout = "1", blocks: Block[] = []): Section => ({
  id: newId(), layout, tone: "plain", space: "normal", joined: false, anchor: "",
  columns: Array.from({ length: columnCount[layout] }, (_, i) => (i ? [] : blocks)),
});

/** Edge-to-edge blocks always get a section of their own. */
function tidy(sections: Section[]) {
  if (!sections.some((s) => s.columns.length + s.columns.flat().length > 2 && s.columns.flat().some(isFull))) return sections;
  return sections.flatMap((s) => {
    const full = s.columns.flat().filter(isFull);
    if (!full.length) return [s];
    if (s.columns.flat().length === 1) return [{ ...s, layout: "1" as const, columns: [full] }];
    const rest = { ...s, columns: s.columns.map((c) => c.filter((b) => !isFull(b))) };
    return [...(rest.columns.flat().length ? [rest] : []), ...full.map((b) => newSection("1", [b]))];
  });
}
const withSections = (doc: PageDoc, sections: Section[]) => ({ ...doc, sections: tidy(sections) });

export function findBlock(doc: PageDoc, id: string) {
  for (const section of doc.sections) {
    for (const [column, blocks] of section.columns.entries()) {
      const index = blocks.findIndex((b) => b.id === id);
      if (index >= 0) return { section, column, index, block: blocks[index] };
    }
  }
  return null;
}

export const updateBlock = (doc: PageDoc, id: string, path: string, value: unknown) =>
  withSections(doc, doc.sections.map((s) =>
    s.columns.some((c) => c.some((b) => b.id === id))
      ? { ...s, columns: s.columns.map((c) => c.map((b) => (b.id === id ? { ...b, p: setIn(b.p, toPath(path), value) } : b))) }
      : s));

export const updateSection = (doc: PageDoc, id: string, patch: Partial<Section>) =>
  withSections(doc, doc.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));

export function setLayout(doc: PageDoc, id: string, layout: Layout) {
  const section = doc.sections.find((s) => s.id === id)!;
  const columns = section.columns.map((c) => c);
  while (columns.length < columnCount[layout]) columns.push([]);
  // Content of columns that disappear moves into the last one that stays.
  const extra = columns.splice(columnCount[layout]).flat();
  if (extra.length) columns[columns.length - 1] = [...columns[columns.length - 1], ...extra];
  return updateSection(doc, id, { layout, columns });
}

export type Spot = { section: string; column: number; index: number };

export function insertBlock(doc: PageDoc, spot: Spot, block: Block) {
  return withSections(doc, doc.sections.map((s) =>
    s.id === spot.section ? { ...s, columns: s.columns.map((c, i) => (i === spot.column ? c.toSpliced(spot.index, 0, block) : c)) } : s));
}
export const removeBlock = (doc: PageDoc, id: string) => {
  const at = findBlock(doc, id);
  if (!at) return doc;
  // An edge-to-edge block is its whole section.
  if (isFull(at.block)) return { ...doc, sections: doc.sections.filter((s) => s !== at.section) };
  return { ...doc, sections: doc.sections.map((s) => (s === at.section ? { ...s, columns: s.columns.map((c) => c.filter((b) => b.id !== id)) } : s)) };
};
export function moveBlock(doc: PageDoc, id: string, spot: Spot) {
  const from = findBlock(doc, id);
  if (!from || isFull(from.block)) return doc;
  const same = from.section.id === spot.section && from.column === spot.column;
  const index = same && from.index < spot.index ? spot.index - 1 : spot.index;
  if (same && index === from.index) return doc;
  return insertBlock(removeBlock(doc, id), { ...spot, index }, from.block);
}
/** One step up or down: within the column, then into the next column or section. */
export function nudgeBlock(doc: PageDoc, id: string, step: 1 | -1) {
  const at = findBlock(doc, id);
  if (!at) return doc;
  if (isFull(at.block)) return nudgeSection(doc, at.section.id, step);
  const { section, column, index } = at;
  const next = index + step;
  if (next >= 0 && next < section.columns[column].length) return moveBlock(doc, id, { section: section.id, column, index: step > 0 ? next + 1 : next });
  const spots = doc.sections.filter((s) => s === section || !s.columns.flat().some(isFull)).flatMap((s) => s.columns.map((c, i) => ({ s, c, i })));
  const target = spots[spots.findIndex((x) => x.s === section && x.i === column) + step];
  return target ? moveBlock(doc, id, { section: target.s.id, column: target.i, index: step > 0 ? 0 : target.c.length }) : doc;
}
const reId = (b: Block): Block => ({ ...b, id: newId() });
export function duplicateBlock(doc: PageDoc, id: string) {
  const at = findBlock(doc, id);
  if (!at) return doc;
  if (isFull(at.block)) return duplicateSection(doc, at.section.id);
  return insertBlock(doc, { section: at.section.id, column: at.column, index: at.index + 1 }, reId(at.block));
}

export const insertSection = (doc: PageDoc, index: number, section: Section) => ({ ...doc, sections: doc.sections.toSpliced(index, 0, section) });
export const removeSection = (doc: PageDoc, id: string) => ({ ...doc, sections: doc.sections.filter((s) => s.id !== id) });
export function moveSection(doc: PageDoc, id: string, to: number) {
  const from = doc.sections.findIndex((s) => s.id === id);
  const index = from < to ? to - 1 : to;
  if (from < 0 || index === from) return doc;
  return insertSection(removeSection(doc, id), index, doc.sections[from]);
}
export function nudgeSection(doc: PageDoc, id: string, step: 1 | -1) {
  const from = doc.sections.findIndex((s) => s.id === id);
  const to = from + step;
  return to < 0 || to >= doc.sections.length ? doc : insertSection(removeSection(doc, id), to, doc.sections[from]);
}
export function duplicateSection(doc: PageDoc, id: string) {
  const index = doc.sections.findIndex((s) => s.id === id);
  const s = doc.sections[index];
  // Link names must stay unique on a page.
  return insertSection(doc, index + 1, { ...s, id: newId(), anchor: "", columns: s.columns.map((c) => c.map(reId)) });
}
export const createBlock = (type: string) => newBlock(type);
