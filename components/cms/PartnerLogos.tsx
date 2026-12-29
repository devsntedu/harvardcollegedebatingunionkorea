import Image from "next/image";

/** Logos over a photo's sky: Harvard on the main page, Harvard and SNT on the admin sign-in page. */
export default function PartnerLogos({ snt }: { snt?: boolean }) {
  return (
    <div className="hv-logos">
      <Image src="/assets/harvard/logo/hcdu-logo.png" alt="Harvard College Debating Union" width={708} height={434} sizes="160px" preload />
      {snt && <Image src="/assets/logo/word-orange.png" alt="SNT" width={1280} height={652} sizes="160px" preload />}
    </div>
  );
}
