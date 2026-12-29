"use client";

import { LangSwitch, T } from "@/components/admin/i18n";

export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="adm adm-gate">
      <div className="adm-gate-lang"><LangSwitch /></div>
      <div className="adm-card">
        <h1><T>This page didn’t load</T></h1>
        <p><T>Your website isn’t affected. Check your internet connection and try again.</T></p>
        <button type="button" className="adm-btn adm-primary" onClick={reset}><T>Try again</T></button>
      </div>
    </main>
  );
}
