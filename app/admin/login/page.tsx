import { LangSwitch, T } from "@/components/admin/i18n";
import Image from "next/image";
import LoginForm from "@/components/admin/LoginForm";
import PartnerLogos from "@/components/cms/PartnerLogos";
import { themeProps } from "@/components/cms/theme";

export default function LoginPage() {
  return (
    <main id="main" className="adm adm-gate adm-gate-split">
      <div className="adm-gate-lang"><LangSwitch /></div>
      <div className="adm-card">
        <Image src="/assets/logo/word-orange.png" alt="SNT" width={1280} height={652} sizes="90px" className="adm-gate-logo" />
        <h1><T>Debate admin</T></h1>
        <LoginForm />
      </div>
      <div {...themeProps} className={`adm-gate-photo ${themeProps.className}`}>
        <div className="hv-hero">
          <Image src="/assets/harvard/home/harvard-campus.jpg" alt="" fill sizes="50vw" preload />
          <div className="wrap">
            <PartnerLogos snt />
            <div className="adm-gate-title">Harvard College Debating Union <em>South Korea</em></div>
          </div>
        </div>
      </div>
    </main>
  );
}
