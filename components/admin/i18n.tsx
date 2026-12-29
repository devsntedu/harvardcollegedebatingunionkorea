"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { ko } from "@/lib/admin/ko";
import { mainKey, pageName } from "@/lib/cms/types";

export type Lang = "en" | "ko";
const LangContext = createContext<{ lang: Lang; setLang: (lang: Lang) => void }>({ lang: "en", setLang: () => {} });

export function LangProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const [lang, show] = useState(initial);
  const setLang = (next: Lang) => {
    document.cookie = `snt-lang=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    show(next);
  };
  return <LangContext value={{ lang, setLang }}><div className="adm-root" lang={lang} data-adm-lang={lang}>{children}</div></LangContext>;
}

/**
 * Admin text in the chosen language. English is the key, and Korean comes from lib/admin/ko.ts.
 * {0} is filled in with the extra values. "Schedule|verb" shows as "Schedule", for words with two meanings.
 */
export function useT() {
  const { lang, setLang } = useContext(LangContext);
  const t = (en: string, ...values: (string | number)[]) =>
    ((lang === "ko" && Object.hasOwn(ko, en) ? ko[en] : en.split("|")[0])).replace(/\{(\d)\}/g, (_: string, i: string) => String(values[Number(i)]));
  const when = (iso: string) =>
    new Intl.DateTimeFormat(lang === "ko" ? "ko-KR" : "en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
  /** The main page has a fixed name to translate. Other names were typed by an admin, so they stay as they are. */
  const nameOf = (page: { key: string | null; title: string }) => (page.key === mainKey ? t(pageName(page)) : page.title);
  return { t, when, nameOf, lang, setLang };
}

/** For pages drawn on the server. */
export const T = ({ children }: { children: string }) => useT().t(children);

/** The same EN | KO switch as in the SNTEnglish LMS. */
export function LangSwitch() {
  const { t, lang, setLang } = useT();
  return (
    <div className="adm-lang" role="group" aria-label={t("Language")}>
      <button type="button" aria-label="English" aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
      <button type="button" aria-label="한국어" aria-pressed={lang === "ko"} onClick={() => setLang("ko")}>KO</button>
    </div>
  );
}
