"use client";

import { useT } from "../i18n";
import { blockTypes, type BlockType } from "@/lib/cms/schema";
import type { Layout } from "@/lib/cms/types";
import { Dialog } from "../ui";

// Little drawings of each block: x, y, width, height, kind (t text, h heading, p picture, b button, c card, n accent).
const art: Record<string, string> = {
  text: "8 8 40 6 h,8 20 64 3 t,8 27 60 3 t,8 34 50 3 t",
  buttons: "12 20 26 10 b,42 20 26 10 c",
  space: "8 10 64 3 t,8 25 64 1 t,8 38 64 3 t",
  hero: "6 5 68 40 p,14 24 38 6 h,14 34 18 6 b",
  banner: "6 8 68 34 n,24 15 32 5 h,30 28 20 7 b",
  doors: "6 7 33 36 p,41 7 33 36 p,11 32 18 4 h,46 32 18 4 h",
  image: "12 6 56 38 p",
  imagetext: "6 9 32 32 p,43 13 26 5 h,43 23 30 3 t,43 30 26 3 t",
  gallery: "6 12 21 26 p,30 12 21 26 p,54 12 21 26 p",
  video: "10 7 60 36 p,36 20 8 10 b",
  logos: "8 18 12 14 n,24 18 12 14 n,44 18 28 3 t,44 25 28 3 t",
  cards: "6 11 21 28 c,30 11 21 28 c,54 11 21 28 c,9 15 12 4 h,33 15 12 4 h,57 15 12 4 h",
  numbers: "8 14 14 14 n,33 14 14 14 n,58 14 14 14 n,8 33 16 3 t,33 33 16 3 t,58 33 16 3 t",
  steps: "8 9 6 6 n,20 10 46 4 h,8 22 6 6 n,20 23 40 4 h,8 35 6 6 n,20 36 48 4 h",
  timeline: "8 18 64 2 t,8 15 7 7 n,32 15 7 7 n,56 15 7 7 n,8 28 14 3 t,32 28 14 3 t,56 28 14 3 t",
  schedule: "6 7 33 36 c,42 7 33 36 c,10 13 8 3 n,21 13 14 3 t,10 22 8 3 n,21 22 14 3 t,46 13 8 3 n,57 13 14 3 t,46 22 8 3 n,57 22 14 3 t",
  prices: "8 12 22 5 h,8 21 18 8 n,38 10 36 12 c,38 27 34 3 t,38 34 30 3 t",
  faq: "8 10 50 4 h,68 10 4 4 n,8 23 44 4 h,68 23 4 4 n,8 36 52 4 h,68 36 4 4 n",
  file: "8 14 64 22 c,14 19 12 12 n,32 20 28 4 h,32 27 20 3 t",
  coaches: "8 7 28 24 p,44 7 28 24 p,8 35 18 4 h,44 35 18 4 h",
  curriculum: "6 6 33 18 c,42 6 33 18 n,6 27 33 18 n,42 27 33 18 c",
  register: "6 7 22 30 c,34 8 40 7 c,34 19 40 7 c,34 32 18 7 b",
  guide: "6 8 18 3 n,6 15 14 3 t,6 22 16 3 t,30 8 26 5 h,30 18 44 3 t,30 25 40 3 t,30 32 42 3 t",
};
const Art = ({ type }: { type: string }) => (
  <svg viewBox="0 0 80 50" aria-hidden="true">
    {art[type].split(",").map((r, i) => {
      const [x, y, w, h, kind] = r.split(" ");
      return <rect key={i} className={`art-${kind}`} x={x} y={y} width={w} height={h} rx={kind === "b" ? 4 : 1.5} />;
    })}
  </svg>
);

const groups: BlockType["group"][] = ["Basics", "Pictures and video", "Information", "Banners", "Debate"];

export function BlockPicker({ onPick, onClose }: { onPick: (type: string) => void; onClose: () => void }) {
  const { t } = useT();
  return (
    <Dialog title={t("Add a block")} size="wide" onClose={onClose}>
      {groups.map((group) => (
        <section key={group} className="adm-pick">
          <h3>{t(group)}</h3>
          <div>
            {Object.entries(blockTypes).filter(([, b]) => b.group === group).map(([type, b]) => (
              <button key={type} type="button" onClick={() => onPick(type)}><Art type={type} /><strong>{t(b.label)}</strong><span>{t(b.about)}</span></button>
            ))}
          </div>
        </section>
      ))}
    </Dialog>
  );
}

export const layoutNames: [Layout, string, number[]][] = [
  ["1", "One column", [1]], ["2", "Two columns", [1, 1]], ["3", "Three columns", [1, 1, 1]],
  ["wide-left", "Wide left", [1.6, 1]], ["wide-right", "Wide right", [1, 1.6]], ["full", "Edge to edge", [1]],
];
export const LayoutArt = ({ parts, full }: { parts: number[]; full?: boolean }) => (
  <span className={`adm-layout ${full ? "is-full" : ""}`} aria-hidden="true">{parts.map((n, i) => <i key={i} style={{ flexGrow: n }} />)}</span>
);

export function SectionPicker({ onPick, onClose }: { onPick: (choice: Layout | "hero" | "banner") => void; onClose: () => void }) {
  const { t } = useT();
  return (
    <Dialog title={t("Add a section")} size="wide" onClose={onClose}>
      <section className="adm-pick">
        <h3>{t("Start with columns")}</h3>
        <div>{layoutNames.map(([id, name, parts]) => <button key={id} type="button" onClick={() => onPick(id)}><LayoutArt parts={parts} full={id === "full"} /><strong>{t(name)}</strong></button>)}</div>
      </section>
      <section className="adm-pick">
        <h3>{t("Or a ready-made section")}</h3>
        <div>{(["hero", "banner"] as const).map((type) => <button key={type} type="button" onClick={() => onPick(type)}><Art type={type} /><strong>{t(blockTypes[type].label)}</strong><span>{t(blockTypes[type].about)}</span></button>)}</div>
      </section>
    </Dialog>
  );
}
