"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "./i18n";
import { Icon } from "./ui";

export type Device = "desktop" | "phone";
const phone = { w: 390, h: 844 };

/** Shows a page the way visitors see it, shrunk to fit the space. */
export default function Viewer({ src, title, device }: { src: string; title: string; device: Device }) {
  const { t } = useT();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [loaded, setLoaded] = useState("");
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);

  const isPhone = device === "phone";
  // A narrow space still shows the computer layout, only smaller. On an actual phone, the page shows at its real size.
  const width = isPhone ? phone.w : size.w < 600 ? size.w : Math.max(size.w, 1280);
  const scale = isPhone ? Math.min(1, (size.h - 24) / phone.h) : size.w / width;
  const height = isPhone ? phone.h : size.h / scale;
  return (
    <div ref={box} className={`adm-viewer adm-viewer-${device}`}>
      {size.w > 0 && (
        <div className="adm-screen" style={{ width: width * scale, height: height * scale }}>
          <iframe key={src} data-device={device} title={title} src={src} onLoad={() => setLoaded(src)} style={{ width, height, transform: `scale(${scale})` }} />
          {loaded !== src && <div className="adm-loading" role="status"><span>{t("Loading…")}</span></div>}
        </div>
      )}
    </div>
  );
}

export function DeviceSwitch({ device, onChange }: { device: Device; onChange: (device: Device) => void }) {
  const { t } = useT();
  return (
    <div className="adm-switch" role="group" aria-label={t("Screen size")}>
      <button type="button" aria-pressed={device === "desktop"} onClick={() => onChange("desktop")}><Icon name="desktop" /><span>{t("Computer")}</span></button>
      <button type="button" aria-pressed={device === "phone"} onClick={() => onChange("phone")}><Icon name="phone" /><span>{t("Phone")}</span></button>
    </div>
  );
}
