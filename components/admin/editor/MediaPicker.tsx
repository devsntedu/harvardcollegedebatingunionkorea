"use client";

import { useT } from "../i18n";
import Image from "next/image";
import { useEffect, useState, type DragEvent } from "react";
import { hideMedia, loadMedia } from "@/lib/admin/actions";
import type { Media } from "@/lib/admin/types";
import { Dialog, Icon } from "../ui";

const limit = 4 * 1024 * 1024; // The web host refuses anything much larger.
const accept = { image: "image/*", video: "video/mp4", file: "application/pdf" };
const names = { image: "picture", video: "video", file: "PDF" };

const wrongKind = { image: "Choose a JPG or PNG picture.", video: "Choose a video saved as MP4.", file: "Choose a PDF." };

/** Makes big camera photos small enough for the web before they are sent. */
async function shrink(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("This picture can’t be opened. Save it as a JPG or PNG and try again.");
  const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  if (scale === 1 && file.size < 1024 * 1024 && /jpeg|png|webp/.test(file.type)) return { blob: file, width, height };
  const canvas = new OffscreenCanvas(width, height);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, width, height);
  // WebP keeps see-through backgrounds, which JPG can't.
  for (const quality of [0.86, 0.7]) {
    const blob = await canvas.convertToBlob({ type: "image/webp", quality });
    if (blob.size < limit) return { blob, width, height };
  }
  throw new Error("This picture is too large. Try a smaller one.");
}

async function upload(file: File, kind: Media["kind"]): Promise<Media> {
  const matches = kind === "image" ? file.type.startsWith("image/") && file.type !== "image/svg+xml" : file.type === accept[kind];
  if (!matches) throw new Error(wrongKind[kind]);
  if (kind !== "image" && file.size > limit) {
    throw new Error(kind === "video" ? "This video is over 4 MB. Put it on YouTube, then add a Video block and paste the link." : "This PDF is over 4 MB. Save a smaller copy and try again.");
  }
  const { blob, width, height } = kind === "image" ? await shrink(file) : { blob: file, width: 0, height: 0 };
  const form = new FormData();
  form.set("file", blob, file.name);
  form.set("width", String(width));
  form.set("height", String(height));
  const response = await fetch("/admin/api/upload", { method: "POST", body: form }).catch(() => null);
  const data = await response?.json().catch(() => null);
  if (!response?.ok || !data?.src) throw new Error(data?.error ?? "The upload didn’t work. Check your internet connection and try again.");
  return { ...data, id: data.src };
}

export default function MediaPicker({ kind, onPick, onClose }: { kind: Media["kind"]; onPick: (media: Media) => void; onClose: () => void }) {
  const { t } = useT();
  const [items, setItems] = useState<Media[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => {
    loadMedia().then((r) => (r.ok ? setItems(r.data) : setError(r.error)), () => setError("Your files couldn’t be loaded. Close this window and try again."));
  }, []);

  const send = async (file?: File) => {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    try {
      onPick(await upload(file, kind));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  const remove = async (m: Media) => {
    const result = await hideMedia(m.id);
    if (result.ok) setItems((all) => all?.filter((x) => x.id !== m.id) ?? null);
    else setError(result.error);
  };
  const shown = items?.filter((m) => m.kind === kind);

  return (
    <Dialog title={t("Choose a {0}", t(names[kind]))} size="wide" onClose={onClose}>
      <label
        className={`adm-drop ${over ? "is-over" : ""}`}
        onDragOver={(e: DragEvent) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e: DragEvent) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files[0]); }}
      >
        <input type="file" accept={accept[kind]} disabled={busy} onChange={(e) => { send(e.target.files?.[0]); e.target.value = ""; }} />
        <strong>{busy ? t("Uploading…") : t("Upload a new {0}", t(names[kind]))}</strong>
        <span>{t("Click here, or drag a file onto this box.")}</span>
      </label>
      {error && <p className="adm-error" role="alert">{t(error)}</p>}
      {!shown && !error && <p className="adm-empty">{t("Loading…")}</p>}
      {shown && !shown.length && <p className="adm-empty">{t("Nothing here yet. Upload the first one above.")}</p>}
      <ul className="adm-media">
        {shown?.map((m) => (
          <li key={m.id}>
            <button type="button" onClick={() => onPick(m)}>
              {m.kind === "image" ? <Image src={m.src} alt="" width={m.width ?? 400} height={m.height ?? 300} sizes="200px" /> : <span className="adm-media-file">{m.kind === "video" ? t("Video") : t("PDF")}</span>}
              <span>{m.name}</span>
            </button>
            {!m.builtIn && <button type="button" className="adm-icon adm-media-x" title={t("Remove from this list")} aria-label={t("Remove {0} from this list", m.name)} onClick={() => remove(m)}><Icon name="close" /></button>}
          </li>
        ))}
      </ul>
    </Dialog>
  );
}
