import type { PrivacyRow, PrivacySection, Text } from "@/lib/harvard-privacy";

const versions = {
  en: { id: "english", name: "English", title: "Privacy Notice", summary: "What we collect and why", date: "Effective" },
  ko: { id: "korean", name: "한국어", title: "개인정보 처리방침", summary: "개인정보의 수집 및 이용", date: "시행일" },
};
type Props = { version: string; intro: Text; summary: PrivacyRow[]; sections: PrivacySection[]; first: "en" | "ko" };

/** A privacy notice in both languages, one after the other. */
export default function PrivacyNotice({ version, intro, summary, sections, first }: Props) {
  const order = first === "en" ? (["en", "ko"] as const) : (["ko", "en"] as const);
  return (
    <div className="wrap hv-policy">
      <nav aria-label="Language">{order.map((lang) => <a key={lang} href={`#${versions[lang].id}`} lang={lang}>{versions[lang].name}</a>)}</nav>
      {order.map((lang) => (
        <article key={lang} id={versions[lang].id} lang={lang}>
          {lang === first ? <h1>{versions[lang].title}</h1> : <h2 className="hv-policy-title">{versions[lang].title}</h2>}
          <p className="fine">{versions[lang].date}: {version}</p>
          <p>{intro[lang]}</p>
          <h3>{versions[lang].summary}</h3>
          <dl>
            {summary.map((row) => (
              <div key={row.label.en}><dt>{row.label[lang]}</dt><dd>{row.text[lang]}</dd></div>
            ))}
          </dl>
          {sections.map((section) => (
            <section key={section.title.en}>
              <h3>{section.title[lang]}</h3>
              {section.body.map((text) => <p key={text.en}>{text[lang]}</p>)}
            </section>
          ))}
        </article>
      ))}
    </div>
  );
}
