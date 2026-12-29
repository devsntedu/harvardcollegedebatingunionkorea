"use client";

import { createContext, useContext } from "react";
import type { LinkTarget } from "@/lib/admin/types";
import type { LinkMap, PageDoc } from "@/lib/cms/types";
import type { Spot } from "./ops";

export type Selection = { type: "block" | "section"; id: string } | null;
export type Drag = { type: "block" | "section"; id: string } | null;

/** Everything blocks on the canvas can do. These functions never change, so blocks redraw only when their content does. */
export type EditorActions = {
  change: (update: (doc: PageDoc) => PageDoc, key?: string) => void;
  select: (selection: Selection) => void;
  /** Selects and opens the settings panel. `src` and `at` are the picture that was clicked, if any. */
  settings: (selection: Selection, src?: string, at?: Element) => void;
  setDrag: (drag: Drag) => void;
  askBlock: (spot: Spot) => void;
  askSection: (index: number) => void;
  drop: (spot: Spot | { sectionIndex: number }) => void;
};

export const ActionsContext = createContext<EditorActions | null>(null);
export const useActions = () => useContext(ActionsContext)!;

export const LinksContext = createContext<{ targets: LinkTarget[]; pages: LinkMap }>({ targets: [], pages: {} });
export const useLinks = () => useContext(LinksContext);
