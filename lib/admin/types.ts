import type { MenuDoc, PageDoc } from "@/lib/cms/types";

export type PageRow = {
  id: string; key: string | null; area: string; kind: "page" | "menu"; archived: boolean; hasDraft: boolean; draftAt: string | null;
  title: string; slug: string | null; liveSlug: string | null; liveAt: string | null; scheduledAt: string | null;
};
export type Version = { version: number; note: string; author: string; publishAt: string; scheduled: boolean };
export type EditablePage = {
  id: string; key: string | null; area: string; kind: "page" | "menu"; archived: boolean; hasDraft: boolean; rev: number;
  doc: PageDoc | MenuDoc; versions: Version[];
};
export type Media = { id: string; kind: "image" | "video" | "file"; src: string; name: string; width: number | null; height: number | null; builtIn?: boolean };
export type Registration = {
  id: string; created_at: string; event: string; email: string; mobile: string; status: string; notes: string;
  division: string; teams: string; contact_name: string;
  messenger: string | null; student_representative: string; relationship: string; school: string | null; grade: string | null;
};
/** A page that links can point to, with its named sections. */
export type LinkTarget = { ref: string; title: string; live: boolean; anchors: string[] };
export type Result<T = null> = { ok: true; data: T } | { ok: false; error: string; conflict?: boolean };
