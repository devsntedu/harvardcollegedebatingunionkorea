"use client";

import { useT } from "../i18n";
import { createElement, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cleanHtml, escapeText } from "@/lib/cms/richtext";
import { Dialog, Icon } from "../ui";
import { useActions } from "./context";
import LinkField from "./LinkField";
import { updateBlock } from "./ops";

type Props = { block: string; path: string; value: string; tag: string; rich?: boolean; className?: string; before?: ReactNode };

/** Text that can be typed into right on the page. */
export default function EditText({ block, path, value, tag, rich = false, className }: Props) {
  const { t } = useT();
  const ref = useRef<HTMLElement>(null);
  const shown = useRef<string | null>(null);
  const { change } = useActions();

  // Only touch the element when the text changed somewhere else (undo, a move), or the cursor would jump.
  useLayoutEffect(() => {
    if (!ref.current || shown.current === value) return;
    ref.current.innerHTML = value;
    shown.current = value;
  }, [value]);

  const save = () => {
    const html = cleanHtml(ref.current!.innerHTML, !rich);
    if (html === shown.current) return;
    shown.current = html;
    change((doc) => updateBlock(doc, block, path, html), `${block}.${path}`);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter" && !rich) {
      e.preventDefault();
      document.execCommand("insertLineBreak");
    }
    if (e.key === "Escape") ref.current?.blur();
  };

  // eslint-disable-next-line react-hooks/refs -- the ref is only handed to React
  return createElement(tag, {
    ref,
    className: ["adm-edit", className].filter(Boolean).join(" "),
    contentEditable: true,
    suppressContentEditableWarning: true,
    role: "textbox",
    "aria-multiline": rich,
    "aria-label": t("Text"),
    "data-empty": value ? undefined : "",
    "data-rich": rich || undefined,
    spellCheck: false,
    onInput: save,
    onBlur: save,
    onKeyDown,
    onFocus: () => {
      if (rich) document.execCommand("defaultParagraphSeparator", false, "p");
      if (rich && !ref.current!.innerHTML) ref.current!.innerHTML = "<p><br></p>";
    },
    onPaste: (e: React.ClipboardEvent) => {
      e.preventDefault();
      const html = rich && e.clipboardData.getData("text/html");
      const text = e.clipboardData.getData("text/plain");
      const clean = html ? cleanHtml(html) : rich
        ? text.split(/\n{2,}/).map((p) => `<p>${escapeText(p.trim()).replaceAll("\n", "<br>")}</p>`).join("")
        : escapeText(text.replace(/\s+/g, " "));
      document.execCommand("insertHTML", false, clean);
    },
    onDrop: (e: React.DragEvent) => e.preventDefault(),
  });
}

const styles = [["p", "Normal text"], ["h2", "Heading"], ["h3", "Subheading"], ["h4", "Small heading"]];

/** Formatting buttons for whichever text the cursor is in. */
export function FormatBar() {
  const { t } = useT();
  const [on, setOn] = useState<{ el: HTMLElement; rich: boolean; bold: boolean; accent: boolean; block: string; list: string; link: string } | null>(null);
  const [link, setLink] = useState<{ range: Range; value: string } | null>(null);

  useEffect(() => {
    const read = () => {
      const node = document.getSelection()?.anchorNode;
      const at = node instanceof Element ? node : node?.parentElement;
      const el = at?.closest<HTMLElement>(".adm-edit");
      if (!at || !el || document.activeElement !== el) return setOn(null);
      const inside = (tags: string) => { const hit = at.closest(tags); return hit && el.contains(hit) && hit !== el ? hit : null; };
      setOn({
        el, rich: el.dataset.rich !== undefined, bold: !!inside("strong,b"), accent: !!inside("em,i"),
        block: inside("h2,h3,h4")?.tagName.toLowerCase() ?? "p", list: inside("ul,ol")?.tagName.toLowerCase() ?? "",
        link: inside("a")?.getAttribute("href") ?? "",
      });
    };
    document.addEventListener("selectionchange", read);
    document.addEventListener("focusout", read);
    return () => {
      document.removeEventListener("selectionchange", read);
      document.removeEventListener("focusout", read);
    };
  }, []);

  const run = (command: string, value?: string) => {
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand(command, false, value);
  };
  const applyLink = () => {
    if (!link) return;
    const el = (link.range.startContainer instanceof Element ? link.range.startContainer : link.range.startContainer.parentElement)?.closest<HTMLElement>(".adm-edit");
    setLink(null);
    // Wait for the dialog to give back the keyboard before writing into the page.
    setTimeout(() => {
      el?.focus();
      const selection = document.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(link.range);
      if (link.value) run("createLink", link.value);
      else run("unlink");
    }, 0);
  };
  const button = (label: string, pressed: boolean, act: () => void, face: ReactNode) => (
    <button type="button" title={t(label)} aria-label={t(label)} aria-pressed={pressed} onClick={act}>{face}</button>
  );

  return (
    <>
      {/* Pressing a button here must not take the cursor out of the text. */}
      <div className="adm-format" role="toolbar" aria-label={t("Text formatting")} hidden={!on} onMouseDown={(e) => { if (!(e.target instanceof HTMLSelectElement)) e.preventDefault(); }}>
        {on?.rich && <div className="adm-format-set">{styles.map(([tag, name]) => <button key={tag} type="button" aria-pressed={on.block === tag} onClick={() => run("formatBlock", tag)}>{t(name)}</button>)}</div>}
        <div className="adm-format-set">
          {button("Bold", !!on?.bold, () => run("bold"), <b>B</b>)}
          {button("Accent color", !!on?.accent, () => run("italic"), <span className="adm-accent">A</span>)}
          {on?.rich && button("Bulleted list", on.list === "ul", () => run("insertUnorderedList"), <Icon name="list" />)}
          {on?.rich && button("Numbered list", on.list === "ol", () => run("insertOrderedList"), "1.")}
          {on?.rich && button("Link", !!on.link, () => {
            const range = document.getSelection()!.getRangeAt(0).cloneRange();
            const a = (range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement)?.closest("a");
            if (a) range.selectNodeContents(a);
            setLink({ range, value: on.link });
          }, <Icon name="link" />)}
          <button type="button" onClick={() => { run("removeFormat"); if (on?.link) run("unlink"); }}>{t("Clear style")}</button>
        </div>
      </div>
      {link && (
        <Dialog title={t("Link")} onClose={() => setLink(null)} footer={<><button type="button" className="adm-btn" onClick={() => setLink(null)}>{t("Cancel")}</button><button type="button" className="adm-btn adm-primary" onClick={applyLink}>{t("Save link")}</button></>}>
          {link.range.collapsed && !link.value ? <p>{t("Select the words you want to turn into a link first, then press the link button again.")}</p> : <LinkField label={t("Opens")} value={link.value} onChange={(value) => setLink({ ...link, value })} />}
        </Dialog>
      )}
    </>
  );
}
