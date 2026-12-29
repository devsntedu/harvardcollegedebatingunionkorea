import PrivacyNotice from "@/components/PrivacyNotice";
import { privacyIntro, privacySections, privacySummary, privacyVersion } from "@/lib/harvard-privacy";

export default function PrivacyPage() {
  return <PrivacyNotice version={privacyVersion} intro={privacyIntro} summary={privacySummary} sections={privacySections} first="en" />;
}
