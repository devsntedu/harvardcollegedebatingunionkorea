import type { Metadata } from "next";
import { shareImage } from "@/lib/share";
import { mainKey, type PageDoc } from "./types";

/** Browser tab title, search description and link preview. */
export function pageMetadata(key: string | null, doc: Pick<PageDoc, "title" | "description">): Metadata {
  const title = key === mainKey ? doc.title : `${doc.title} | HCDU X South Korea`;
  const description = doc.description || undefined;
  return { title, description, openGraph: { type: "website", title, description, images: shareImage } };
}
