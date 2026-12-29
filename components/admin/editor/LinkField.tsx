"use client";

import { useT } from "../i18n";
import { useId, useState } from "react";
import { privacyLink, resolveLink } from "@/lib/cms/links";
import { useLinks } from "./context";

const kindOf = (value: string) => (value.startsWith("mailto:") ? "email" : value.startsWith("tel:") ? "phone" : value && !value.startsWith("page:") && value !== privacyLink ? "web" : "");
const prefix: Record<string, string> = { email: "mailto:", phone: "tel:", web: "" };

/** Picks where a link or button goes: a page, a part of a page, a website, an email or a phone number. */
export default function LinkField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const { t, nameOf } = useT();
  const id = useId();
  const { targets } = useLinks();
  const titleOf = (p: (typeof targets)[number]) => nameOf({ ...p, key: p.ref });
  const [kind, setKind] = useState(kindOf(value));
  // Follows undo, which can swap one kind of link for another.
  const [last, setLast] = useState(value);
  if (last !== value) {
    setLast(value);
    if (value) setKind(kindOf(value));
  }
  const refs = targets.flatMap((t) => [`page:${t.ref}`, ...t.anchors.map((a) => `page:${t.ref}#${a}`)]);
  const lost = !kind && value.startsWith("page:") && !refs.includes(value);
  const typed = kind ? value.replace(/^(mailto:|tel:)/, "") : "";
  const wrong = kind && typed && resolveLink(value, {}) === null;

  const pick = (choice: string) => {
    if (choice in prefix) {
      setKind(choice);
      onChange("");
    } else {
      setKind("");
      onChange(choice);
    }
  };
  const type = (text: string) => {
    const clean = text.trim();
    if (!clean) return onChange("");
    if (kind === "web") return onChange(/^(https?:\/\/|\/|#)/i.test(clean) || !clean.includes(".") ? clean : `https://${clean}`);
    onChange(prefix[kind] + (kind === "phone" ? clean.replace(/[^\d+]/g, "") : clean));
  };

  return (
    <div className="adm-field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={kind || value} onChange={(e) => pick(e.target.value)}>
        <option value="">{t("Nothing yet")}</option>
        {lost && <option value={value}>{t("A page that is no longer available")}</option>}
        <optgroup label={t("Pages")}>
          {targets.flatMap((p) => [
            <option key={p.ref} value={`page:${p.ref}`}>{titleOf(p)}{p.live ? "" : t(" (not published)")}</option>,
            ...p.anchors.map((a) => <option key={`${p.ref}#${a}`} value={`page:${p.ref}#${a}`}>{"\u00A0\u00A0\u00A0"}{titleOf(p)}: {a}</option>),
          ])}
          <option value={privacyLink}>{t("Privacy Notice")}</option>
        </optgroup>
        <optgroup label={t("Somewhere else")}>
          <option value="web">{t("A website address")}</option>
          <option value="email">{t("An email address")}</option>
          <option value="phone">{t("A phone number")}</option>
        </optgroup>
      </select>
      {kind && (
        <input
          key={kind}
          defaultValue={typed}
          type={kind === "email" ? "email" : "text"}
          placeholder={{ web: "https://www.example.com", email: "name@example.com", phone: "02-1234-5678" }[kind]}
          aria-label={{ web: t("Website address"), email: t("Email address"), phone: t("Phone number") }[kind]}
          onChange={(e) => type(e.target.value)}
        />
      )}
      {wrong && <small className="adm-bad">{t("This doesn’t look complete yet.")}</small>}
    </div>
  );
}
