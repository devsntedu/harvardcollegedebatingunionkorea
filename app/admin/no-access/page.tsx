import { LangSwitch, T } from "@/components/admin/i18n";
import { signOut } from "@/lib/admin/actions";

export default function NoAccessPage() {
  return (
    <main id="main" className="adm adm-gate">
      <div className="adm-gate-lang"><LangSwitch /></div>
      <div className="adm-card">
        <h1><T>This account can’t open the debate admin</T></h1>
        <p><T>Sign in with the debate admin account instead.</T></p>
        <form action={signOut}><button className="adm-btn adm-primary"><T>Use another account</T></button></form>
      </div>
    </main>
  );
}
