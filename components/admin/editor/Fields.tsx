"use client";

import { useT } from "../i18n";
import Image from "next/image";
import { useState } from "react";
import type { Media } from "@/lib/admin/types";
import { plainText } from "@/lib/cms/richtext";
import { normalizeProps, visible, type Field } from "@/lib/cms/schema";
import type { Clip, Picture, Props } from "@/lib/cms/types";
import { Icon } from "../ui";
import LinkField from "./LinkField";
import MediaPicker from "./MediaPicker";

type Change = (path: string, value: unknown, key?: string) => void;

function ImageField({ label, value, onChange }: { label: string; value: Picture | null; onChange: (value: Picture | null) => void }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const [x, y] = (value?.focus ?? "50% 50%").split(" ").map(parseFloat);
  const pick = (m: Media) => {
    onChange({ src: m.src, alt: value?.alt ?? "", w: m.width ?? 1600, h: m.height ?? 1200, focus: "50% 50%" });
    setOpen(false);
  };
  return (
    <div className="adm-field" role="group" aria-label={label}>
      <span>{label}</span>
      {value ? (
        <>
          <button
            type="button" className="adm-focus" aria-label={t("Choose which part of the picture stays in view")}
            onClick={(e) => {
              if (!e.detail) return;
              const box = e.currentTarget.getBoundingClientRect();
              const part = (at: number, start: number, size: number) => Math.round(Math.min(Math.max((at - start) / size, 0), 1) * 100);
              onChange({ ...value, focus: `${part(e.clientX, box.left, box.width)}% ${part(e.clientY, box.top, box.height)}%` });
            }}
          >
            <Image src={value.src} alt="" width={value.w} height={value.h} sizes="300px" />
            <i style={{ left: `${x}%`, top: `${y}%` }} />
          </button>
          <small>{t("Click the most important part of the picture to keep it in view.")}</small>
          <div className="adm-pair">
            <button type="button" className="adm-btn" onClick={() => setOpen(true)}>{t("Change")}</button>
            <button type="button" className="adm-btn adm-quiet" onClick={() => onChange(null)}>{t("Remove")}</button>
          </div>
          <label className="adm-sub">{t("Describe the picture")}
            <input value={value.alt} maxLength={300} onChange={(e) => onChange({ ...value, alt: e.target.value })} placeholder={t("Students holding certificates")} />
            <small>{t("Read aloud to visitors who can’t see it.")}</small>
          </label>
        </>
      ) : <button type="button" className="adm-btn" onClick={() => setOpen(true)}>{t("Choose a picture")}</button>}
      {open && <MediaPicker kind="image" onPick={pick} onClose={() => setOpen(false)} />}
    </div>
  );
}

function FileField({ label, kind, value, onChange }: { label: string; kind: "video" | "file"; value: (Clip & { name?: string }) | null; onChange: (value: unknown) => void }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const what = t(kind === "video" ? "video" : "PDF");
  return (
    <div className="adm-field" role="group" aria-label={label}>
      <span>{label}</span>
      {value && <p className="adm-file-name">{value.name || decodeURIComponent(value.src.split("/").pop()!)}</p>}
      <div className="adm-pair">
        <button type="button" className="adm-btn" onClick={() => setOpen(true)}>{value ? t("Change") : t("Choose a {0}", what)}</button>
        {value && <button type="button" className="adm-btn adm-quiet" onClick={() => onChange(null)}>{t("Remove")}</button>}
      </div>
      {open && (
        <MediaPicker
          kind={kind} onClose={() => setOpen(false)}
          onPick={(m) => {
            // The site's own videos come with a still picture of the same name.
            onChange(kind === "video" ? { src: m.src, poster: m.builtIn ? m.src.replace(/\.mp4$/, ".jpg") : "" } : { src: m.src, name: m.name });
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

const nameOf = (field: Field, entry: Props, i: number, t: (en: string) => string) => {
  const kind = t(field.itemName!);
  const words = (field.item ?? []).filter((f) => f.t === "line" || f.t === "rich").map((f) => plainText(entry[f.k])).find(Boolean);
  const image = field.item?.find((f) => f.t === "image");
  return words || (image && entry[image.k]?.alt) || `${kind[0].toUpperCase()}${kind.slice(1)} ${i + 1}`;
};

function ListField({ field, value, path, onChange, hit }: { field: Field; value: Props[]; path: string; onChange: Change; hit?: string }) {
  const { t } = useT();
  // Clicking a picture on the page opens that picture here.
  const [open, setOpen] = useState(() => (hit ? value.findIndex((entry) => field.item!.some((f) => f.t === "image" && entry[f.k]?.src === hit)) : -1));
  const move = (from: number, to: number) => {
    const next = value.toSpliced(from, 1);
    onChange(path, next.toSpliced(to, 0, value[from]));
    setOpen(open === from ? to : -1);
  };
  const full = field.max !== undefined && value.length >= field.max;
  return (
    <div className="adm-field" role="group" aria-label={t(field.label)}>
      <span>{t(field.label)}</span>
      <ul className="adm-items">
        {value.map((entry, i) => (
          <li key={i} className={open === i ? "is-open" : undefined}>
            <div className="adm-item-head">
              <button type="button" className="adm-item-name" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>{field.fixed ? entry.en?.slice(0, 60) : nameOf(field, entry, i, t)}</button>
              {!field.fixed && (
                <>
                  <button type="button" className="adm-icon" title={t("Move up")} aria-label={t("Move up")} disabled={!i} onClick={() => move(i, i - 1)}><Icon name="up" /></button>
                  <button type="button" className="adm-icon" title={t("Move down")} aria-label={t("Move down")} disabled={i === value.length - 1} onClick={() => move(i, i + 1)}><Icon name="down" /></button>
                </>
              )}
            </div>
            {open === i && (
              <div className="adm-item-body">
                <Fields fields={field.item!} value={entry} path={`${path}.${i}`} onChange={onChange} />
                {!field.fixed && (
                  <div className="adm-pair">
                    <button type="button" className="adm-btn" disabled={full} onClick={() => { onChange(path, value.toSpliced(i + 1, 0, entry)); setOpen(i + 1); }}>{t("Copy")}</button>
                    <button type="button" className="adm-btn adm-quiet" onClick={() => { onChange(path, value.toSpliced(i, 1)); setOpen(-1); }}>{t("Delete")}</button>
                  </div>
                )}
              </div>
            )}
          </li>
        ))}
      </ul>
      {!field.fixed && (
        <button type="button" className="adm-btn adm-add" disabled={full} onClick={() => { onChange(path, [...value, normalizeProps(field.item!, {}, true)]); setOpen(value.length); }}>
          <Icon name="plus" /> {t("Add {0}", t(field.itemName!))}
        </button>
      )}
      {full && <small>{t("That’s the most this block can hold.")}</small>}
    </div>
  );
}

/** Settings for a block, built from lib/cms/schema.ts. Text is left out, because it is typed on the page itself. */
export default function Fields({ fields, value, path = "", onChange, hit }: { fields: Field[]; value: Props; path?: string; onChange: Change; hit?: string }) {
  const { t } = useT();
  const shown = fields.filter((f) => f.t !== "line" && f.t !== "rich" && visible(f, value));
  const texts = fields.some((f) => f.t === "line" || f.t === "rich");
  return (
    <>
      {shown.map((f) => {
        const at = path ? `${path}.${f.k}` : f.k;
        const v = value[f.k];
        const set = (next: unknown) => onChange(at, next, at);
        switch (f.t) {
          case "select":
            return <label key={f.k} className="adm-field">{t(f.label)}<select value={v} onChange={(e) => onChange(at, e.target.value)}>{f.options!.map(([id, name]) => <option key={id} value={id}>{t(name)}</option>)}</select></label>;
          case "toggle":
            return <label key={f.k} className="adm-toggle"><input type="checkbox" checked={v} onChange={(e) => onChange(at, e.target.checked)} />{t(f.label)}</label>;
          case "number":
            return <label key={f.k} className="adm-field">{t(f.label)}<input type="number" min={0} value={v} onChange={(e) => set(Number(e.target.value))} /></label>;
          case "area":
            return <label key={f.k} className="adm-field">{t(f.label)}<textarea rows={4} value={v} onChange={(e) => set(e.target.value)} /></label>;
          case "plain":
            return <label key={f.k} className="adm-field">{t(f.label)}<input value={v} onChange={(e) => set(e.target.value)} />{f.help && <small>{t(f.help)}</small>}</label>;
          case "link":
            return <LinkField key={f.k} label={t(f.label)} value={v} onChange={set} />;
          case "image":
            return <ImageField key={f.k} label={t(f.label)} value={v} onChange={set} />;
          case "video": case "file":
            return <FileField key={f.k} label={t(f.label)} kind={f.t} value={v} onChange={set} />;
          case "list":
            return <ListField key={f.k} field={f} value={v} path={at} onChange={onChange} hit={hit} />;
        }
      })}
      {texts && <p className="adm-hint">{t("To change the words, click them on the page.")}</p>}
    </>
  );
}
