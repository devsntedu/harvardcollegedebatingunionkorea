import Image from "next/image";

/** The SNT and Harvard logos over a photo's sky, on the main page and the admin sign-in page. */
export default function PartnerLogos() {
  return (
    <div className="hv-logos">
      <Image src="/assets/logo/word-orange.png" alt="SNT" width={1280} height={652} sizes="160px" preload />
      <Image src="/assets/harvard/logo/hcdu-logo.png" alt="Harvard College Debating Union" width={708} height={434} sizes="160px" preload />
    </div>
  );
}
