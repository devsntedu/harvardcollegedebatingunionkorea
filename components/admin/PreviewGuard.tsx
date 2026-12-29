"use client";

import { useEffect } from "react";
import { touchMouse } from "./touchMouse";

/** Inside the admin site's view of a page: links move the admin site along, and forms can't be sent by accident. */
export default function PreviewGuard({ path }: { path: string }) {
  // Viewer marks its frame with the chosen screen, so switching doesn't have to load the page again.
  // This comes first: a drag must not count as a click on a link.
  useEffect(() => {
    const frame = window.frameElement as HTMLElement | null;
    if (!frame) return;
    const isPhone = () => frame.dataset.device === "phone";
    const mark = () => document.documentElement.classList.toggle("touch-mouse", isPhone());
    const watch = new MutationObserver(mark);
    watch.observe(frame, { attributeFilter: ["data-device"] });
    mark();
    const stop = touchMouse(isPhone);
    return () => {
      watch.disconnect();
      stop();
      document.documentElement.classList.remove("touch-mouse");
    };
  }, []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a");
      if (!link) return;
      e.preventDefault();
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return void window.open(url.href, "_blank", "noopener");
      if (url.hash && [path, location.pathname].includes(url.pathname)) document.getElementById(url.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
      else parent.postMessage({ debateLink: url.pathname }, location.origin);
    };
    const onSubmit = (e: Event) => {
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener("click", onClick, true);
    window.addEventListener("submit", onSubmit, true);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("submit", onSubmit, true);
    };
  }, [path]);
  return null;
}
