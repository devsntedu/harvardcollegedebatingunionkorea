import "server-only";
import { itinerary, schedule } from "@/lib/harvard";
import { guide, guideClosing, type Block as GuideBlock } from "@/lib/harvard-guide";
import { links } from "@/lib/links";
import { storedRoot as hv } from "./address";
import { escapeText as esc } from "./richtext";
import type { MenuDoc, PageDoc, Props, Section } from "./types";

/**
 * The original pages, as blocks. Visitors see the pages in the database. These are shown only without the Supabase
 * settings, and tell the admin site which pictures and videos the site came with. Changes here have no effect online.
 */
export type Seed = { key: string; kind: "page" | "menu"; doc: PageDoc | MenuDoc };

let count = 0;
const id = () => `s${++count}`;
type Draft = { type: string; p: Props };
const b = (type: string, p: Props): Draft => ({ type, p });
const text = (html: string, p: Props = {}) => b("text", { html, ...p });
const section = (blocks: Draft[] | Draft[][], options: Partial<Section> = {}): Section => {
  const columns = (Array.isArray(blocks[0]) ? blocks : [blocks]) as Draft[][];
  return {
    id: id(), layout: "1", tone: "plain", space: "normal", joined: false, anchor: "", ...options,
    columns: columns.map((column) => column.map((x) => ({ id: id(), ...x }))),
  };
};
const ul = (...items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;

const sizes: Record<string, [number, number]> = {
  "gallery/award-winners": [2400, 1600], "gallery/hosts-at-podium": [1599, 2399], "gallery/staff-group": [2400, 1600],
  "gallery/student-speech": [1599, 2399], "gallery/students-seated": [1600, 2400], "gallery/students-with-coach": [1600, 2400],
  "home/harvard-campus": [2400, 1680], "home/invitational-banner": [1800, 2400], "home/team-korea-flag": [2400, 1800],
  "nationals/debater": [1354, 2031], "nationals/speaker": [1372, 2059],
  "invitational/boston-street-banner": [768, 1024], "invitational/dinner-menu": [768, 1024],
  "videos/rachael-park": [1280, 720], "videos/seunghun-lee": [1280, 720],
};
const photo = (name: string, alt: string, focus = "50% 50%") => {
  const [w, h] = sizes[name] ?? [1536, 2048];
  return { src: `/assets/harvard/${name}.jpg`, alt, w, h, focus };
};
const interview = (name: string) => ({ src: `/assets/harvard/videos/${name}.mp4`, poster: `/assets/harvard/videos/${name}.jpg` });
const hvAbout = "Harvard College Debating Union and SNT Korea have partnered to bring elite World Schools debate training, national qualifying tournaments, and the Harvard Invitational in Boston to students across South Korea.";
const path = [
  "Compete at HCDU Korea Nationals, the national qualifier",
  "Top performers earn an exclusive invitation",
  "Register for HCDU training and the Boston Camp",
  "Train as Team Korea with HCDU debaters and coaches",
  "Represent South Korea in Boston at the Harvard College World Schools Invitational, April 14–16, 2027",
];

const harvard: PageDoc = {
  title: "HCDU X South Korea | SNT Debate", slug: hv, description: hvAbout,
  sections: [
    section([b("hero", {
      style: "cover", image: photo("home/harvard-campus", ""), title: "Harvard College Debating Union <em>South Korea</em>",
      lead: "Next qualifier: <strong>Winter Edition</strong>, January 30–31, 2027, Online / Zoom",
      buttons: [{ label: "Korea Nationals 2027", link: "page:nationals", style: "light" }],
    })]),
    section([b("logos", {
      images: [
        { image: { src: "/assets/harvard/logo/hcdu-logo.png", alt: "Harvard College Debating Union", w: 708, h: 434 } },
      ],
      html: `<p>${hvAbout}</p>`,
    })], { space: "small" }),
    section([
      b("imagetext", { balance: "photo", ratio: "4 / 3", images: [{ image: photo("home/invitational-banner", "Korean students at Harvard holding a Harvard College World Schools Invitational banner", "50% 78%") }], html: "<h2>Where Korean students debate on a <em>Harvard stage</em></h2>" }),
      b("imagetext", { balance: "photo", side: "right", ratio: "4 / 3", images: [{ image: photo("home/team-korea-flag", "Korean students at Harvard holding the South Korean flag", "50% 70%") }], html: "<h2>Exclusive invitation as a representative of <em>South Korea</em></h2>" }),
    ], { joined: true }),
    section([
      text("<h2>Your Path to Harvard</h2>"),
      b("steps", { style: "list", items: path.map((title) => ({ title })) }),
      b("buttons", { align: "center", buttons: [{ label: "Register Now", link: "page:register", style: "light" }] }),
    ], { tone: "brand" }),
  ],
};

const register = { label: "Register Now", link: "page:register", style: "solid" };

const nationals: PageDoc = {
  title: "Korea Nationals", slug: `${hv}/korea-nationals`, description: hvAbout,
  sections: [
    section([b("hero", {
      style: "title", logo: { src: "/assets/harvard/logo/hcdu-korean-nationals.png", alt: "", w: 799, h: 487 },
      title: "Harvard College Debating Union – South Korea Nationals", lead: "January 30–31, 2027",
      text: "<p>Winter Edition | Qualifier 2 | Venue: Online/Zoom | WSDC Format</p>",
      buttons: [register, { label: "Tournament Guide", link: "page:guide", style: "line" }],
    })]),
    section([
      b("imagetext", {
        ratio: "1 / 1", images: [{ image: photo("nationals/speaker", "A speaker addressing the room beside a whiteboard", "50% 30%") }],
        html: `<h2>Who can participate?</h2>${ul("Students who meet the division age requirements <strong>(Junior: ages 9–12 / Senior: ages 12–18, as of the tournament date).</strong>", "Students who are Korean nationals or are currently enrolled in a school based in South Korea.", "Foreign students are welcome to participate; however, eligibility for invitational selection may be limited.", "Teams have 3–4 members in the Junior Division and 3–5 members in the Senior Division.")}`,
        box: "<p>There will be two elimination round categories for each division.</p>",
        facts: [{ label: "Junior Ages 9–12", text: "Open and U10*" }, { label: "Senior Ages 12–18", text: "Open and U14*" }],
        fine: "*Under categories may change based on the final participant age list and break pool size.",
      }),
      b("imagetext", {
        side: "right", ratio: "1 / 1", images: [{ image: photo("nationals/debater", "A debater listening closely during a round", "30% 30%") }],
        html: `<h2>What are the benefits?</h2>${ul("Fair, high-quality competition with a vetted judging panel.", "Official certification of participation and achievement.")}`,
        box: "<p><strong>Top Senior Division (Open) students receive exclusive invitations to the Boston Camp and Harvard College World Schools Invitational 2027 (April 14–16, 2027, Boston).</strong></p><p>Junior Division and U-category (U10 and U14) students are not eligible for the invitation.</p>",
      }),
    ], { joined: true }),
    section([
      text("<h2>Tournament Schedule</h2><p>GMT +9 Korea Time</p>", { size: "lead" }),
      b("schedule", { days: schedule.map((d) => ({ name: d.name, date: d.date, events: d.events.map(([time, title, t]) => ({ time, title, text: t })) })) }),
    ], { tone: "tint" }),
    section([
      text("<h2>Registration Timeline</h2>"),
      b("steps", { style: "cards", items: [{ title: "Team Registration" }, { title: "Payment", text: "140,000 KRW Per Debater" }, { title: "Slot Confirmation" }, { title: "Team &amp; Speaker Information Submission" }] }),
      b("banner", {
        style: "panel", facts: [{ label: "Regular Registration", text: "until January 10, 2027" }, { label: "Late Registration", text: "January 11–20, 2027" }],
        fine: "Refunds will not be available after January 10, 2027.", buttons: [{ ...register, style: "light" }],
      }),
      text("<p>Successfully registered students will receive tournament updates, announcements, reminders, and Zoom access information.</p>", { size: "small" }),
    ]),
  ],
};

const guideHtml = (block: GuideBlock) => {
  switch (block.type) {
    case "p": return `<p>${esc(block.text)}</p>`;
    case "ul": return ul(...block.items.map(esc));
    case "ol": return `<ol start="${block.start}">${block.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ol>`;
    case "table":
      return `<table><thead><tr>${block.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${block.rows
        .map((row) => `<tr>${row.map((cell, i) => (i ? `<td>${esc(cell)}</td>` : `<th>${esc(cell)}</th>`)).join("")}</tr>`).join("")}</tbody></table>`;
  }
};

const guidePage: PageDoc = {
  title: "Tournament Guide", slug: `${hv}/tournament-guide`, description: hvAbout,
  sections: [
    section([b("hero", {
      style: "title", logo: { src: "/assets/harvard/logo/hcdu-korean-nationals.png", alt: "", w: 799, h: 487 }, title: "Tournament Guide", lead: "January 30–31, 2027",
      text: "<p>HCDU South Korea Nationals | Winter Edition | Online / Zoom | WSDC Format</p>",
      buttons: [register, { label: "Korea Nationals", link: "page:nationals", style: "line" }],
    })]),
    section([b("guide", {
      intro: "This guide is based on the World Schools Debating Championships (WSDC) Tournament Committee and Debate Rules, modified for HCDU South Korea Nationals as noted throughout.",
      chapters: guide.map((c) => ({ title: esc(c.title), sections: c.sections.map((s) => ({ title: esc(s.title), html: s.blocks.map(guideHtml).join("").replace("tournament webpage", '<a href="page:register">tournament webpage</a>') })) })),
      closing: esc(guideClosing),
    })], { joined: true, space: "none" }),
  ],
};

const student = (name: string, video: string, titles: string[]) => [
  b("video", { mode: "player", ratio: "16 / 9", video: interview(video) }),
  text(`<h2>${name}</h2>${ul(...titles)}`),
];
const lee = student("Seunghun Lee", "seunghun-lee", ["Korea WSDC Representative", "YTN-HUFS 2024 Champion", "HCDU Korea Nationals 2026 Semi-Finalist"]);
const park = student("Rachael Park", "rachael-park", ["HCDU Korea Nationals 2025 Champion", "Asia Schools Debating Championship 2026 Champion"]);

const gallery: PageDoc = {
  title: "Gallery and Archives", slug: `${hv}/gallery-and-archives`, description: hvAbout,
  sections: [
    section([b("hero", { style: "title", title: "Gallery and Archives" })]),
    section([[lee[0]], [lee[1]]], { layout: "wide-left", joined: true }),
    section([b("gallery", { layout: "3", ratio: "2 / 3", images: [
      { image: photo("gallery/students-with-coach", "Students gathered around a coach") },
      { image: photo("gallery/students-seated", "Students seated in a lecture room") },
      { image: photo("gallery/student-speech", "A student giving a speech at the podium") },
    ] })], { joined: true }),
    section([[park[1]], [park[0]]], { layout: "wide-right", joined: true }),
    section([b("gallery", { layout: "mosaic", ratio: "3 / 2", images: [
      { image: photo("gallery/hosts-at-podium", "Two hosts at the podium") },
      { image: photo("gallery/award-winners", "Students holding their award certificates") },
      { image: photo("gallery/staff-group", "Tournament staff and coaches on stage") },
    ] })], { joined: true }),
  ],
};

const inv = (name: string, alt: string, focus?: string) => ({ image: photo(`invitational/${name}`, alt, focus) });
const experience = (title: string, words: string, ratio: string, images: Props[], right = false) =>
  b("imagetext", { side: right ? "right" : "left", ratio, images, html: `<h2>${title}</h2><p>${words}</p>` });

const hwcsi: PageDoc = {
  title: "HCWSI", slug: `${hv}/hwcsi`, description: hvAbout,
  sections: [
    section([b("hero", {
      style: "title", title: "Harvard College World Schools Invitational", lead: "April 14–16, 2027", text: "<p>60–90+ teams worldwide</p>",
      buttons: [{ label: "Harvard College Debating Union Website", link: links.harvardUnion, style: "line" }],
    })]),
    section([
      b("gallery", { layout: "3", ratio: "3 / 4", images: [
        inv("campus-tour", "Students on a guided walking tour"),
        inv("boston-street-banner", "Students holding the invitational banner in Boston"),
        inv("team-dinner", "Team dinner at a long table"),
      ] }),
      b("cards", { style: "plain", cols: "3", items: [
        { title: "One of the world's most prestigious World Schools tournaments" },
        { title: "Korea's partner SNT selects only qualifier-based top performers" },
        { title: "April 2026: 15 Korean students (5 teams) joined a Boston camp with HCDU debaters, alumni &amp; coaches" },
      ] }),
    ], { joined: true }),
    section([[text("<h2>Boston Camp and HCWSI Tournament Schedule</h2>")], [
      b("steps", { style: "days", items: itinerary.map(([date, title, t]) => ({ date, title, text: t })) }),
    ]], { layout: "wide-right", tone: "tint" }),
    section([
      experience("Intensive Training and Networking", "Train and connect with former debaters and alumni from Harvard, Yale, and MIT.", "1 / 1", [inv("training-session", "Students in a training session with a coach", "50% 62%")]),
      experience("Dining and Social Experiences", "End each day with memorable group dinners at some of the best restaurants in town.", "3 / 4", [inv("group-dinner", "Students at a group dinner", "50% 60%"), inv("dinner-menu", "Printed dinner menu with the SNT logo", "50% 30%")], true),
      experience("International Competition", "Explore Cambridge while competing against talented students from around the world.", "1 / 1", [inv("debate-round", "A debate round in progress", "50% 80%"), inv("audience", "Students taking notes during a round", "50% 80%"), inv("campus-walk", "Students walking across campus", "50% 60%"), inv("campus-night", "Students on campus at night", "50% 70%")]),
      experience("Safe and Enjoyable Travel", "Enjoy guided tours, group activities, and safe travel with at least three dedicated chaperones.", "3 / 4", [inv("harbor-tour", "The group in front of a historic ship in Boston", "50% 75%"), inv("restaurant", "Students dining together", "50% 60%")], true),
    ]),
  ],
};

const registerPage: PageDoc = {
  title: "Register", slug: `${hv}/register`, description: hvAbout,
  sections: [
    section([b("hero", { style: "title", title: "Register for Korea Nationals", lead: "January 30–31, 2027" })]),
    section([b("register", {
      aside: "<h2>How registration works</h2><ol><li><strong>Registration</strong> Select your division and the number of team slots you wish to register. Team and speaker information is not required at this stage.</li><li><strong>Payment</strong> After submitting this form, you will receive payment instructions. 140,000 KRW per debater.</li><li><strong>Slot Confirmation</strong> Tournament slots will be confirmed upon successful payment.</li><li><strong>Team &amp; Speaker Information</strong> Confirmed registrants will receive a separate form.</li></ol>",
      facts: [{ label: "Regular Registration", text: "until January 10, 2027" }, { label: "Late Registration", text: "January 11–20, 2027" }],
      fine: "Refunds will not be available after January 10, 2027.",
    })], { joined: true, space: "none" }),
  ],
};

const item = (label: string, link: string) => ({ id: id(), label, link });
export const seeds: Seed[] = [
  { key: "harvard", kind: "page", doc: harvard },
  { key: "nationals", kind: "page", doc: nationals },
  { key: "guide", kind: "page", doc: guidePage },
  { key: "gallery", kind: "page", doc: gallery },
  { key: "hwcsi", kind: "page", doc: hwcsi },
  { key: "register", kind: "page", doc: registerPage },
  { key: "menu-harvard", kind: "menu", doc: {
    title: "Harvard menu", name: "HCDU Korea",
    items: [item("Korea Nationals", "page:nationals"), item("Tournament Guide", "page:guide"), item("Gallery and Archives", "page:gallery"), item("HCWSI", "page:hwcsi")],
    cta: item("Register Now", "page:register"),
    footer: [
      item("☎ 디베이트: 02-508-0583", "tel:025080583"), item("@hcdu_korea_nationals", links.harvardInstagram),
      item("SNT Main Website", links.sntEdu), item("Privacy Notice (개인정보 처리방침)", `/${hv}/privacy`),
    ],
  } },
];
