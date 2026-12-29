import type { NextConfig } from "next";

/** Pictures uploaded in the admin site. Must match lib/cms/schema.ts. */
const media = new URL(process.env.NEXT_PUBLIC_DEBATE_MEDIA_URL ?? "https://sntenglish-public.s3.ap-southeast-2.amazonaws.com");

const config: NextConfig = {
  // Addresses from when this site was a section of SNT Debate.
  redirects: async () => [
    { source: "/harvardcollegedebatingunionkorea", destination: "/", permanent: true },
    { source: "/harvardcollegedebatingunionkorea/:path+", destination: "/:path+", permanent: true },
  ],
  images: {
    remotePatterns: [new URL(`${media.origin}/debate/**`)],
  },
};

export default config;
