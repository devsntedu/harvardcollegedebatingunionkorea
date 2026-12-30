import Link from "next/link";
import { createElement, Fragment, type ReactNode } from "react";
import { isExternal, resolveLink } from "./links";
import type { LinkMap } from "./types";

/**
 * Formatted text is stored as a small set of HTML tags. Everything else is dropped here,
 * so nothing pasted or saved can add scripts or styles to the site.
 */
type Element = { tag: string; href?: string; start?: number; kids: Node[] };
type Node = string | Element;

const alias: Record<string, string> = { b: "strong", i: "em", div: "p", h1: "h2", h5: "h4", h6: "h4" };
const inlineTags = new Set(["strong", "em", "small", "br", "a"]);
const blockTags = new Set(["p", "h2", "h3", "h4", "ul", "ol", "li", "table", "thead", "tbody", "tr", "th", "td"]);
const textBlocks = new Set(["p", "h2", "h3", "h4"]);
const entities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

const decode = (s: string) =>
  s.replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (all, dec, hex, name) => {
    if (name) return entities[name] ?? all;
    const code = dec ? Number(dec) : parseInt(hex, 16);
    return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
  });
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function parse(html: string, inline: boolean): Node[] {
  const root: Element = { tag: "", kids: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const closeTo = (tags: string[], stops: string[]) => {
    for (let i = stack.length - 1; i > 0; i--) {
      if (tags.includes(stack[i].tag)) return void (stack.length = i);
      if (stops.includes(stack[i].tag)) return;
    }
  };
  let skip = "";
  for (const [token, name, attrs] of html.matchAll(/<!--[\s\S]*?-->|<\/?([a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|[^<]+|</gi)) {
    const raw = name?.toLowerCase();
    if (skip) {
      if (raw === skip && token[1] === "/") skip = "";
      continue;
    }
    if (!raw) {
      if (!token.startsWith("<!--")) top().kids.push(decode(token));
      continue;
    }
    if (raw === "script" || raw === "style") {
      if (token[1] !== "/") skip = raw;
      continue;
    }
    const tag = alias[raw] ?? raw;
    if (!inlineTags.has(tag) && (inline || !blockTags.has(tag))) continue;
    if (token[1] === "/") {
      closeTo([tag], []);
      continue;
    }
    if (blockTags.has(tag)) {
      if (!["li", "tr", "td", "th", "thead", "tbody"].includes(tag)) closeTo([...textBlocks], ["li", "td", "th"]);
      if (tag === "li") closeTo(["li"], ["ul", "ol"]);
    }
    const node: Element = { tag, kids: [] };
    if (tag === "a") node.href = decode(attrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)')/i)?.slice(1).find(Boolean) ?? "");
    if (tag === "ol") node.start = Number(attrs.match(/start\s*=\s*["']?(\d+)/i)?.[1]) || undefined;
    top().kids.push(node);
    if (tag !== "br") stack.push(node);
  }
  if (inline) return root.kids;

  // Loose text between blocks becomes paragraphs.
  const out: Node[] = [];
  let loose: Node[] = [];
  const flush = () => {
    if (loose.some((n) => textOf(n).trim())) out.push({ tag: "p", kids: loose });
    loose = [];
  };
  for (const node of root.kids) {
    if (typeof node === "string" || inlineTags.has(node.tag)) loose.push(node);
    else {
      flush();
      if (textOf(node).trim()) out.push(node);
    }
  }
  flush();
  return out;
}

const textOf = (node: Node): string => (typeof node === "string" ? node : node.tag === "br" ? "\n" : node.kids.map(textOf).join(""));

function write(node: Node): string {
  if (typeof node === "string") return escape(node);
  if (node.tag === "br") return "<br>";
  const kids = node.kids.map(write).join("");
  if (node.tag === "a") return node.href ? `<a href="${escape(node.href)}">${kids}</a>` : kids;
  return `<${node.tag}${node.start ? ` start="${node.start}"` : ""}>${kids}</${node.tag}>`;
}

export const cleanHtml = (html: string, inline = false) => {
  const out = parse(html, inline).map(write).join("");
  return inline ? out.replace(/^(\s|<br>)+|(\s|<br>)+$/g, "") : out;
};

export const plainText = (html: string) => parse(html ?? "", true).map(textOf).join("").replace(/\s+/g, " ").trim();
export const escapeText = escape;

type Options = {
  inline?: boolean;
  pages: LinkMap;
  /** Turns "Section 3.7" and email addresses into links. Used in the Tournament Guide. */
  refs?: boolean;
};

/** Links "Section 3.7", both numbers in "Sections 1.6 and 1.7", and email addresses, which may break after the @ to fit on phones. */
const linkRefs = (text: string) =>
  text.split(/(Sections? \d+\.\d+(?: and \d+\.\d+)?|[\w.]+@[\w.]+\w)/).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.includes("@")) {
      const [name, host] = part.split("@");
      return <a key={i} href={`mailto:${part}`}>{name}@<wbr />{host}</a>;
    }
    return part.split(" and ").map((ref, j) => (
      <Fragment key={`${i}-${j}`}>{j > 0 && " and "}<a href={`#s${ref.replace(/^\D+/, "").replace(".", "-")}`}>{ref}</a></Fragment>
    ));
  });

/** Formatted text as page content. */
export function renderHtml(html: string, { inline = false, pages, refs }: Options): ReactNode {
  const draw = (node: Node, key: number, heads?: string[]): ReactNode => {
    if (typeof node === "string") return refs ? <Fragment key={key}>{linkRefs(node)}</Fragment> : node;
    if (node.tag === "br") return <br key={key} />;
    // Browsers and React both complain about loose spaces between table and list parts.
    const loose = ["ul", "ol", "table", "thead", "tbody", "tr"].includes(node.tag);
    const kids = loose ? node.kids.filter((k) => typeof k !== "string" && k.tag !== "br") : node.kids;
    if (node.tag === "a") {
      const href = resolveLink(node.href ?? "", pages);
      const inner = kids.map((k, i) => draw(k, i));
      if (!href) return <Fragment key={key}>{inner}</Fragment>;
      return href.startsWith("/") ? (
        <Link key={key} href={href}>{inner}</Link>
      ) : (
        <a key={key} href={href} {...(isExternal(href) && { target: "_blank", rel: "noopener" })}>{inner}</a>
      );
    }
    if (node.tag === "table") {
      const firstRow = (kids[0] as Element | undefined)?.kids.find((k) => typeof k !== "string") as Element | undefined;
      const names = firstRow?.kids.filter((k) => typeof k !== "string").map(textOf);
      return <table key={key}>{kids.map((k, i) => draw(k, i, names))}</table>;
    }
    if (node.tag === "tr") {
      return (
        <tr key={key}>
          {kids.map((k, i) => {
            const cell = k as Element;
            const inner = cell.kids.map((c, j) => draw(c, j));
            return cell.tag === "th" ? <th key={i}>{inner}</th> : <td key={i} data-label={heads?.[i]}>{inner}</td>;
          })}
        </tr>
      );
    }
    return createElement(node.tag, { key, start: node.start }, ...kids.map((k, i) => draw(k, i, heads)));
  };
  return parse(html ?? "", inline).map((node, i) => draw(node, i));
}

/** Splits a heading at its line breaks, so each line can animate separately. */
export const lines = (html: string) => cleanHtml(html ?? "", true).split("<br>");
