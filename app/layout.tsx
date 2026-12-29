import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

const icon = "/assets/harvard/logo/hcdu-icon.png";

export const metadata: Metadata = {
  title: "HCDU X South Korea",
  description: "Harvard College Debating Union South Korea: Korea Nationals, training and the Harvard Invitational.",
  icons: { icon, apple: icon },
};

export const viewport: Viewport = { themeColor: "#fffcf9", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
