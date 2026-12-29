import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { LangProvider } from "@/components/admin/i18n";
import "./admin.css";

export const metadata: Metadata = { title: "Admin | HCDU X South Korea", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // The last choice on this computer, or the browser's language the first time.
  const chosen = (await cookies()).get("snt-lang")?.value ?? (await headers()).get("accept-language")?.slice(0, 2);
  return <LangProvider initial={chosen === "ko" ? "ko" : "en"}>{children}</LangProvider>;
}
