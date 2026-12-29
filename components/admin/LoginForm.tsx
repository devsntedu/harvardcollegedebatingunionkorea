"use client";

import { useT } from "./i18n";
import { useActionState } from "react";
import { signIn } from "@/lib/admin/actions";

export default function LoginForm() {
  const { t } = useT();
  const [error, action, busy] = useActionState(signIn, "");
  return (
    <form action={action} className="adm-form">
      <label className="adm-field">{t("Email")}<input name="email" type="email" autoComplete="username" required /></label>
      <label className="adm-field">{t("Password")}<input name="password" type="password" autoComplete="current-password" required /></label>
      {error && <p className="adm-error" role="alert">{t(error)}</p>}
      <button className="adm-btn adm-primary" disabled={busy}>{busy ? t("Signing in…") : t("Sign in")}</button>
    </form>
  );
}
