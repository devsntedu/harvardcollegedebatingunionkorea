import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import AutoVideo from "@/components/AutoVideo";
import CountUp from "@/components/CountUp";
import GuideContents from "@/components/harvard/GuideContents";
import RegisterForm from "@/components/harvard/RegisterForm";
import Reveal from "@/components/Reveal";
import { isExternal, resolveLink } from "@/lib/cms/links";
import { lines, plainText, renderHtml } from "@/lib/cms/richtext";
import type { Block, LinkMap, Picture, Props } from "@/lib/cms/types";
import HeroFrame from "./HeroFrame";
import PartnerLogos from "./PartnerLogos";
import SampleViewer from "./SampleViewer";

type TextOptions = { className?: string; rich?: boolean; lang?: string; before?: ReactNode; refs?: boolean; reveal?: boolean };
type TextTag = "div" | "p" | "span" | "h1" | "h2" | "h3" | "h4" | "b" | "strong" | "small" | "dt" | "dd" | "figcaption" | "summary";

/**
 * How a block draws its text. The public site draws plain elements; the editor swaps in
 * ones that can be typed into, so both always use the same layout.
 */
export type Kit = {
  edit: boolean;
  pages: LinkMap;
  text: (path: string, value: string, tag: TextTag, options?: TextOptions) => ReactNode;
};

export const viewKit = (pages: LinkMap): Kit => ({
  edit: false,
  pages,
  text(_, value, Tag, { rich, before, refs, reveal, ...rest } = {}) {
    if (!value) return null;
    const content = <>{before}{renderHtml(value, { inline: !rich, pages, refs })}</>;
    return reveal ? <Reveal as={Tag as "div"} {...rest}>{content}</Reveal> : <Tag {...rest}>{content}</Tag>;
  },
});

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(" ");
/** Leaves out a part without content. In the editor it stays, and shows while the block is selected. */
const part = (k: Kit, filled: unknown, node: ReactNode) =>
  filled ? node : k.edit ? <div className="cms-blank" data-empty="">{node}</div> : null;

function Photo({ v, ratio = "auto", sizes = "(max-width: 900px) 100vw, 560px", eager }: { v: Picture | null; ratio?: string; sizes?: string; eager?: boolean }) {
  if (!v) return <div className="hv-photo cms-nophoto" style={{ aspectRatio: ratio === "auto" ? "4 / 3" : ratio }} />;
  if (ratio === "auto") return <Image className="cms-photo" src={v.src} alt={v.alt} width={v.w} height={v.h} sizes={sizes} preload={eager} />;
  return (
    <div className="hv-photo" style={{ aspectRatio: ratio }}>
      <Image src={v.src} alt={v.alt} fill sizes={sizes} preload={eager} style={{ objectPosition: v.focus }} />
    </div>
  );
}

const Plain = ({ v, sizes, alt, eager }: { v: Picture; sizes: string; alt?: string; eager?: boolean }) => (
  <Image src={v.src} alt={alt ?? v.alt} width={v.w} height={v.h} sizes={sizes} preload={eager} style={{ objectPosition: v.focus }} />
);

/** A link on the site, or a plain box in the editor, where clicking should select instead of leave. */
function Go({ k, to, className, children }: { k: Kit; to: string; className?: string; children: ReactNode }) {
  const href = k.edit ? null : resolveLink(to, k.pages);
  if (!href) return <span className={className}>{children}</span>;
  if (href.startsWith("/") && !href.startsWith("/assets/")) return <Link className={className} href={href}>{children}</Link>;
  return <a className={className} href={href} {...((isExternal(href) || href.startsWith("/assets/")) && { target: "_blank", rel: "noopener" })}>{children}</a>;
}

const buttonStyle: Record<string, string> = { solid: "btn", line: "btn btn-line", light: "btn btn-white", text: "h-link" };
function Buttons({ k, items, className = "actions", glass }: { k: Kit; items: Props[]; className?: string; glass?: boolean }) {
  // A button that leads nowhere would only confuse visitors.
  const shown = items.map((b, i) => ({ b, i })).filter(({ b }) => k.edit || (b.label && resolveLink(b.link, k.pages)));
  if (!shown.length) return null;
  return (
    <div className={className}>
      {shown.map(({ b, i }) => (
        <Go key={i} k={k} to={b.link} className={glass && b.style === "line" ? "btn btn-glass" : buttonStyle[b.style]}>
          {k.text(`buttons.${i}.label`, b.label, "span")}
        </Go>
      ))}
    </div>
  );
}

function Facts({ k, items, base = "facts" }: { k: Kit; items: Props[]; base?: string }) {
  return items.map((f, i) => (
    <div key={i}>{k.text(`${base}.${i}.label`, f.label, "dt")}{k.text(`${base}.${i}.text`, f.text, "dd")}</div>
  ));
}

const iconFile = (name: string) => `/assets/icons/${name}.svg`;

function Hero(p: Props, k: Kit) {
  const title = () => k.text("title", p.title, "h1");
  if (p.style === "video") {
    return (
      <div className="hero">
        <div className="wrap hero-copy">
          <h1>
            {k.text("kicker", p.kicker, "span", { className: "hero-name" })}
            {k.edit ? k.text("title", p.title, "span") : lines(p.title).map((l, i) => <span key={i}>{renderHtml(l, { inline: true, pages: k.pages })} </span>)}
          </h1>
          {k.text("lead", p.lead, "p", { className: "hv-meta" })}
          <Buttons k={k} items={p.buttons} />
        </div>
        <HeroFrame clip={p.video} />
        {part(k, p.text, <div className="wrap hero-intro">{k.text("text", p.text, "div", { rich: true, reveal: true })}</div>)}
      </div>
    );
  }
  if (p.style === "split") {
    return (
      <div className="h-hero">
        <div className="wrap">
          <div className="h-hero-copy">
            {k.text("kicker", p.kicker, "p", { className: "cms-kicker" })}
            {title()}
            {k.text("lead", p.lead, "p", { className: "hv-date" })}
            {k.text("text", p.text, "div", { rich: true, className: "h-hero-text" })}
            <Buttons k={k} items={p.buttons} />
          </div>
          <div className="h-hero-photo">
            {p.image ? <Plain v={p.image} sizes="(max-width: 900px) 100vw, 640px" eager /> : <Photo v={null} ratio="3 / 2" />}
            {p.bubble1 && <span className="h-bubble h-bubble-a" aria-hidden="true">{p.bubble1}</span>}
            {p.bubble2 && <span className="h-bubble h-bubble-b" aria-hidden="true">{p.bubble2}</span>}
          </div>
        </div>
      </div>
    );
  }
  if (p.style === "cover") {
    return (
      <div className="hv-hero">
        {/* With the logo, the top of the photo always shows, so it stays on its light sky. */}
        {p.image && <Image src={p.image.src} alt="" fill sizes="100vw" preload style={{ objectPosition: p.logos ? `${p.image.focus.split(" ")[0]} 0%` : p.image.focus }} />}
        <div className="wrap">
          {p.logos && <PartnerLogos />}
          {k.text("kicker", p.kicker, "p", { className: "hv-next" })}
          {title()}
          {k.text("lead", p.lead, "p", { className: "hv-next" })}
          {k.text("text", p.text, "div", { rich: true, className: "hv-next" })}
          <Buttons k={k} items={p.buttons} />
        </div>
      </div>
    );
  }
  return (
    <div className={cx("hv-head", !p.logo && !p.buttons.length && "hv-head-short")}>
      <div className="wrap">
        {p.logo && <Plain v={p.logo} sizes="260px" eager />}
        {k.text("kicker", p.kicker, "p", { className: "cms-kicker" })}
        {title()}
        {k.text("lead", p.lead, "p", { className: "hv-date" })}
        {k.text("text", p.text, "div", { rich: true, className: "hv-meta" })}
        <Buttons k={k} items={p.buttons} />
      </div>
    </div>
  );
}

function Banner(p: Props, k: Kit) {
  if (p.style === "video") {
    return (
      <div className="apply">
        {p.video && <AutoVideo clip={p.video} />}
        <div className="wrap apply-copy">
          {k.text("title", p.title, "h2", { reveal: true })}
          {k.text("html", p.html, "div", { rich: true, reveal: true, className: "apply-text" })}
          {k.text("highlight", p.highlight, "p", { reveal: true, className: "deadline" })}
          <Buttons k={k} items={p.buttons} glass />
          {k.text("fine", p.fine, "p", { reveal: true, className: "apply-fine" })}
        </div>
      </div>
    );
  }
  if (p.style === "card") {
    return (
      <Reveal className="h-start-card">
        <div>
          {k.text("title", p.title, "h2")}
          {k.text("html", p.html, "div", { rich: true })}
          {k.text("highlight", p.highlight, "p", { className: "cms-strong" })}
          <Buttons k={k} items={p.buttons} />
          {k.text("fine", p.fine, "p", { className: "fine" })}
        </div>
        {p.image && <Plain v={p.image} sizes="(max-width: 900px) 100vw, 460px" />}
      </Reveal>
    );
  }
  const split = p.title && p.html && !p.facts.length;
  return (
    <Reveal className={cx("cms-panel", split && "cms-panel-split")}>
      {k.text("title", p.title, "h2")}
      <div>
        {k.text("html", p.html, "div", { rich: true })}
        {p.facts.length > 0 && <dl><Facts k={k} items={p.facts} /></dl>}
        {k.text("highlight", p.highlight, "p", { className: "cms-strong" })}
        {k.text("fine", p.fine, "p", { className: "cms-panel-fine" })}
        <Buttons k={k} items={p.buttons} />
      </div>
    </Reveal>
  );
}

function Doors(p: Props, k: Kit) {
  const small = p.style === "small";
  return (
    <Reveal className={small ? "h-students" : "doors"}>
      {p.items.map((d: Props, i: number) => {
        const at = `items.${i}`;
        if (small) {
          return (
            <Go key={i} k={k} to={d.link} className="cms-row-link">
              {d.image ? <Plain v={d.image} alt="" sizes="(max-width: 600px) 40vw, 200px" /> : <Photo v={null} ratio="16 / 9" />}
              <span>{k.text(`${at}.title`, d.title, "strong")}{k.text(`${at}.text`, d.text, "span")}{k.text(`${at}.extra`, d.extra, "span")}{k.text(`${at}.label`, d.label, "b")}</span>
            </Go>
          );
        }
        return (
          <Go key={i} k={k} to={d.link} className={cx("door", d.crop && "door-crop")}>
            {d.video ? <AutoVideo clip={d.video} /> : d.image && <Image src={d.image.src} alt="" fill sizes="(max-width: 900px) 100vw, 720px" style={{ objectPosition: d.image.focus }} />}
            <div className="door-copy">
              {k.text(`${at}.title`, d.title, "h3")}
              {k.text(`${at}.text`, d.text, "p")}
              {k.text(`${at}.extra`, d.extra, "p", { className: "door-date" })}
              {k.text(`${at}.label`, d.label, "span", { className: "door-go" })}
            </div>
          </Go>
        );
      })}
    </Reveal>
  );
}

function ImageText(p: Props, k: Kit) {
  const photo = p.balance === "photo";
  const n = p.images.length;
  return (
    <Reveal className={cx(photo ? "hv-statement" : "hv-row", p.side === "right" && "hv-flip")}>
      <div className={cx("hv-photos", n > 1 && "hv-photos-2")}>
        {p.images.map((x: Props, i: number) => <Photo key={i} v={x.image} ratio={p.ratio} sizes={photo ? "(max-width: 900px) 100vw, 680px" : undefined} />)}
      </div>
      <div className="cms-text cms-lines">
        {k.text("html", p.html, "div", { rich: true })}
        {part(k, p.box || p.facts.length || p.fine, (
          <div className="hv-box">
            {k.text("box", p.box, "div", { rich: true })}
            {p.facts.length > 0 && <dl><Facts k={k} items={p.facts} /></dl>}
            {k.text("fine", p.fine, "p", { className: "fine" })}
          </div>
        ))}
        <Buttons k={k} items={p.buttons} className="actions cms-actions-left" />
      </div>
    </Reveal>
  );
}

const youtubeId = (url: string) => url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/)?.[1];

function Video(p: Props, k: Kit) {
  const id = youtubeId(p.youtube);
  const style = { aspectRatio: p.ratio };
  return (
    <Reveal className="cms-video">
      {id ? (
        <iframe src={`https://www.youtube-nocookie.com/embed/${id}`} title={plainText(p.caption) || "Video"} style={style} loading="lazy" allow="fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
      ) : !p.video ? (
        <Photo v={null} ratio={p.ratio} />
      ) : p.mode === "loop" ? (
        <div className="hv-photo cms-loop" style={style}><AutoVideo clip={p.video} /></div>
      ) : (
        <video controls preload="none" playsInline poster={p.video.poster || undefined} src={p.video.src} style={style} aria-label={plainText(p.caption) || undefined} />
      )}
      {k.text("caption", p.caption, "p", { className: "fine" })}
    </Reveal>
  );
}

function Cards(p: Props, k: Kit) {
  if (p.style !== "boxes") {
    const withIcons = p.style === "icons";
    return (
      <div className={cx(withIcons ? "staff" : "cms-plain", `cms-cols-${p.cols}`)}>
        {p.items.map((c: Props, i: number) => (
          <Reveal key={i} className="cms-text cms-lines">
            {withIcons && c.icon && <Image src={iconFile(c.icon)} alt="" width={40} height={40} />}
            {k.text(`items.${i}.title`, c.title, "h3")}
            {k.text(`items.${i}.big`, c.big, "p", { className: "cms-big" })}
            {k.text(`items.${i}.html`, c.html, "div", { rich: true })}
          </Reveal>
        ))}
      </div>
    );
  }
  return (
    <div className={`comp-grid cms-cols-${p.cols}`}>
      {p.items.map((c: Props, i: number) => (
        <Reveal key={i} className={cx("comp-card cms-text cms-lines", c.tone !== "white" && `cms-card-${c.tone}`, c.wide && "cms-wide", c.big ? "cms-has-big" : false)}>
          {c.icon && <Image src={iconFile(c.icon)} alt="" width={40} height={40} />}
          {k.text(`items.${i}.title`, c.title, "h3")}
          {k.text(`items.${i}.big`, c.big, "p", { className: "mid" })}
          {k.text(`items.${i}.html`, c.html, "div", { rich: true })}
        </Reveal>
      ))}
    </div>
  );
}

function Numbers(p: Props, k: Kit) {
  const rows = p.style === "rows";
  return (
    <div className={rows ? undefined : "h-proof"}>
      <dl className={rows ? "stats" : undefined}>
        {p.items.map((x: Props, i: number) => (
          <div key={i}>
            <dt>{k.text(`items.${i}.label`, x.label, "span")}{k.text(`items.${i}.note`, x.note, "small")}</dt>
            <dd>{k.edit ? `${x.value}${x.suffix}` : <CountUp end={x.value} suffix={x.suffix} />}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Steps(p: Props, k: Kit) {
  const className = { cards: "hv-register", list: "cms-path", two: "cms-two", days: "cms-days" }[p.style as string];
  const half = Math.ceil(p.items.length / 2);
  return (
    <ol className={className} style={p.style === "two" ? { gridTemplateRows: `repeat(${half}, auto)` } : undefined}>
      {p.items.map((s: Props, i: number) => {
        const date = k.text(`items.${i}.date`, s.date, "span", { className: "hv-time" });
        const title = (tag: "h3" | "span") => k.text(`items.${i}.title`, s.title, tag);
        const text = (tag: "p" | "small") => k.text(`items.${i}.text`, s.text, tag);
        if (p.style === "cards") return <li key={i}>{date}{title("span")}{text("small")}</li>;
        if (p.style === "days") return <li key={i}>{date ?? <span />}<div>{title("h3")}{text("p")}</div></li>;
        return <li key={i}><span className="cms-no" aria-hidden="true">{i + 1}</span><div>{date}{title(p.style === "two" ? "h3" : "span")}{text("p")}</div></li>;
      })}
    </ol>
  );
}

function Prices(p: Props, k: Kit) {
  return (
    <div className="programs">
      {p.items.map((x: Props, i: number) => {
        const at = `items.${i}`;
        return (
          <Reveal as="article" key={i} className="program">
            <div className="program-head">
              {k.text(`${at}.title`, x.title, "h3")}
              {part(k, x.price, <p className="price">{k.text(`${at}.price`, x.price, "span")}{k.text(`${at}.priceNote`, x.priceNote, "small")}</p>)}
              {part(k, x.price2, <p className="price price-sub">{k.text(`${at}.price2`, x.price2, "span")}{k.text(`${at}.price2Note`, x.price2Note, "small")}</p>)}
            </div>
            <div className="program-body cms-text cms-lines">
              {x.facts.length > 0 && <dl className="facts"><Facts k={k} items={x.facts} base={`${at}.facts`} /></dl>}
              {k.text(`${at}.lead`, x.lead, "p", { className: "program-lead" })}
              {k.text(`${at}.html`, x.html, "div", { rich: true })}
              {k.text(`${at}.note`, x.note, "div", { rich: true, className: "note" })}
              {x.images.some((s: Props) => s.image) && (k.edit ? (
                <div className="samples">
                  {x.images.map((s: Props, j: number) => s.image && (
                    <span key={j} className="cms-sample"><Plain v={s.image} sizes="180px" /></span>
                  ))}
                </div>
              ) : <SampleViewer images={x.images.flatMap((s: Props) => s.image ?? [])} />)}
              {k.text(`${at}.fine`, x.fine, "p", { className: "fine" })}
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

/** Opens and closes on the site. Always open in the editor, so everything can be typed into. */
function Fold({ k, className, title, children }: { k: Kit; className: string; title: ReactNode; children: ReactNode }) {
  if (k.edit) return <div className={className}><div className="cms-summary">{title}</div>{children}</div>;
  return <details className={className}><summary>{title}</summary>{children}</details>;
}

function Coaches(p: Props, k: Kit) {
  const compact = p.style === "compact";
  return (
    <div className={compact ? "h-coach-grid" : "coach-grid"}>
      {p.items.map((c: Props, i: number) => {
        const at = `items.${i}`;
        const words = (
          <>
            {k.text(`${at}.name`, c.name, "h3")}
            {k.text(`${at}.role`, c.role, "p", { className: "cms-role" })}
            {k.text(`${at}.html`, c.html, "div", { rich: true })}
          </>
        );
        const photo = c.image ? <Plain v={c.image} sizes={compact ? "(max-width: 600px) 100vw, 270px" : "(max-width: 600px) 100vw, 540px"} /> : <Photo v={null} ratio="3 / 4" />;
        if (compact) return <Reveal as="article" key={i} className="h-coach cms-lines">{photo}<div>{words}</div></Reveal>;
        return (
          <Reveal as="article" key={i} className="coach cms-lines">
            {photo}{words}
            {part(k, c.bio, <Fold k={k} className="bio" title={k.text(`${at}.bioLabel`, c.bioLabel, "span") ?? "Read more"}>{k.text(`${at}.bio`, c.bio, "div", { rich: true })}</Fold>)}
          </Reveal>
        );
      })}
    </div>
  );
}

function Curriculum(p: Props, k: Kit) {
  const before = p.items.map((_: Props, i: number) => p.items.slice(0, i).reduce((n: number, s: Props) => n + s.sessions.length, 0));
  return (
    <div className="stages">
      {p.items.map((stage: Props, i: number) => (
        <Reveal as="article" key={i} className={`stage stage-${stage.color}`}>
          <header>
            <div>
              {k.text(`items.${i}.range`, stage.range, "p", { className: "stage-range" })}
              {k.text(`items.${i}.title`, stage.title, "h3")}
            </div>
            {stage.icon && <Image src={iconFile(stage.icon)} alt="" width={72} height={72} />}
          </header>
          <ol start={before[i] + 1}>
            {stage.sessions.map((s: Props, j: number) => (
              <li key={j}>
                <span className="session-no" aria-hidden="true">{before[i] + j + 1}</span>
                <div>
                  {k.text(`items.${i}.sessions.${j}.title`, s.title, "h4")}
                  {k.text(`items.${i}.sessions.${j}.theme`, s.theme, "p", { className: "session-theme" })}
                  {k.text(`items.${i}.sessions.${j}.text`, s.text, "p")}
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      ))}
    </div>
  );
}

function Guide(p: Props, k: Kit) {
  return (
    <div className="guide">
      <GuideContents chapters={p.chapters.map((c: Props) => ({ title: plainText(c.title), sections: c.sections.map((s: Props) => plainText(s.title)) }))} />
      <div className="guide-body">
        {k.text("intro", p.intro, "p", { className: "guide-intro" })}
        {p.chapters.map((chapter: Props, i: number) => (
          <section key={i}>
            {k.text(`chapters.${i}.title`, chapter.title, "h2")}
            {chapter.sections.map((s: Props, j: number) => (
              <section key={j} id={`s${i + 1}-${j + 1}`}>
                <h3><span>{i + 1}.{j + 1}</span> {k.text(`chapters.${i}.sections.${j}.title`, s.title, "b")}</h3>
                {k.text(`chapters.${i}.sections.${j}.html`, s.html, "div", { rich: true, refs: true, className: "guide-text" })}
              </section>
            ))}
          </section>
        ))}
        {k.text("closing", p.closing, "p", { className: "guide-closing" })}
      </div>
    </div>
  );
}

const drawers: Record<string, (p: Props, k: Kit) => ReactNode> = {
  hero: Hero,
  banner: Banner,
  doors: Doors,
  imagetext: ImageText,
  video: Video,
  cards: Cards,
  numbers: Numbers,
  steps: Steps,
  prices: Prices,
  coaches: Coaches,
  curriculum: Curriculum,
  guide: Guide,
  text: (p, k) => k.text("html", p.html, "div", { rich: true, reveal: true, className: `cms-text cms-${p.size} cms-${p.align} cms-${p.list}` }),
  buttons: (p, k) => <Buttons k={k} items={p.buttons} className={`actions cms-actions-${p.align}`} />,
  space: (p) => <div className={`cms-space cms-space-${p.size}`}>{p.line && <hr />}</div>,
  image: (p, k) => (
    <Reveal className="cms-image">
      <Go k={k} to={p.link}><Photo v={p.image} ratio={p.ratio} sizes="(max-width: 900px) 100vw, 1120px" /></Go>
      {k.text("caption", p.caption, "p", { className: "fine" })}
    </Reveal>
  ),
  gallery: (p) => (
    <Reveal className={p.layout === "3" ? "hv-trio" : p.layout === "mosaic" ? "hv-mosaic" : `cms-gallery cms-cols-${p.layout}`}>
      {p.images.map((x: Props, i: number) => (
        <Photo key={i} v={x.image} ratio={p.layout === "mosaic" && i === 0 && p.images.length > 2 ? "3 / 4" : p.ratio} sizes="(max-width: 600px) 80vw, 560px" />
      ))}
    </Reveal>
  ),
  logos: (p, k) => (
    <Reveal className="cms-logos">
      <div className="hv-logos">{p.images.map((x: Props, i: number) => x.image && <Plain key={i} v={x.image} sizes="130px" />)}</div>
      {k.text("html", p.html, "div", { rich: true })}
    </Reveal>
  ),
  timeline: (p, k) => (
    <Reveal as="ol" className={cx("timeline", `cms-timeline-${Math.min(p.items.length, 5)}`)}>
      {p.items.map((x: Props, i: number) => (
        <li key={i} className={x.key ? "key" : undefined}>
          {k.text(`items.${i}.date`, x.date, "b")}{k.text(`items.${i}.title`, x.title, "span")}{k.text(`items.${i}.note`, x.note, "small")}
        </li>
      ))}
    </Reveal>
  ),
  schedule: (p, k) => (
    <div className={cx("hv-days", p.days.length === 1 && "cms-one-day")}>
      {p.days.map((day: Props, i: number) => (
        <Reveal key={i} className="hv-day">
          <h3>{k.text(`days.${i}.name`, day.name, "span")} {k.text(`days.${i}.date`, day.date, "small")}</h3>
          <ol>
            {day.events.map((e: Props, j: number) => (
              <li key={j}>
                {k.text(`days.${i}.events.${j}.time`, e.time, "span", { className: "hv-time" }) ?? <span className="hv-time" />}
                <div>{k.text(`days.${i}.events.${j}.title`, e.title, "h4")}{k.text(`days.${i}.events.${j}.text`, e.text, "p")}</div>
              </li>
            ))}
          </ol>
        </Reveal>
      ))}
    </div>
  ),
  faq: (p, k) => (
    <div className="cms-faq">
      {p.items.map((x: Props, i: number) => (
        <Fold key={i} k={k} className="bio" title={k.text(`items.${i}.title`, x.title, "span")}>
          {k.text(`items.${i}.html`, x.html, "div", { rich: true, className: "cms-text cms-bullets" })}
        </Fold>
      ))}
    </div>
  ),
  file: (p, k) => p.file || k.edit ? (
    <Go k={k} to={p.file?.src ?? ""} className="cms-file">
      <span className="cms-file-tag" aria-hidden="true">PDF</span>
      <span>{k.text("title", p.title, "strong")}{k.text("text", p.text, "span")}</span>
    </Go>
  ) : null,
  // The form sits beside its editable guide, and is locked in the editor.
  register: (p, k) => (
    <div className="reg">
      <aside>
        {k.text("aside", p.aside, "div", { rich: true })}
        {p.facts.length > 0 && <dl><Facts k={k} items={p.facts} /></dl>}
        {k.text("fine", p.fine, "p")}
      </aside>
      {k.edit ? <div inert className="cms-locked"><RegisterForm /></div> : <RegisterForm />}
    </div>
  ),
};

export const drawBlock = (block: Block, k: Kit) => drawers[block.type](block.p, k);
