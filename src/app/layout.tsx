import { ReactNode } from "react";

import { Playfair_Display, Inter } from "next/font/google";

import "./globals.css";
import "@/styles/pieces.css";
import "@/styles/wall.css";
import { PageContent } from "@/components/layout/PageContent";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteNotice } from "@/components/layout/SiteNotice";
import { GalleryInfoProvider } from "@/components/shared";
import { siteName, siteUrl } from "@/config/site";
import { getBusinessData } from "@/lib/businessData";
import { getOpenHours, isNoticeOver } from "@/lib/galleryInfo";
import { getGalleryInfo } from "@/lib/sanity";

import type { Metadata } from "next";

const playfair = Playfair_Display({
  // Without latin-ext the letters ě, š, č, ř, ž arrive late and move the page.
  subsets: ["latin", "latin-ext"],
  variable: "--font-playfair",
});

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
});

// Published CMS changes appear without rebuilding the website.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const openHours = getOpenHours(await getGalleryInfo());
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${siteName} v Karviné`, template: `%s | ${siteName}` },
    description: `Obrazy, keramika a sklo místních umělců. Galerie na Fryštátské ulici v Karviné-Fryštátě${openHours && `, otevřeno ${openHours}`}.`,
    openGraph: { type: "website", siteName, locale: "cs_CZ" },
    twitter: { card: "summary_large_image" },
  };
}

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const info = await getGalleryInfo();

  return (
    <html
      lang="cs"
      className={`${playfair.variable} ${inter.variable}`}>
      <body>
        <div className="site">
          {info.notice && !isNoticeOver(info.notice) && <SiteNotice {...info.notice} />}
          <SiteHeader info={info} />
          <PageContent>
            <GalleryInfoProvider info={info}>{children}</GalleryInfoProvider>
          </PageContent>
          <SiteFooter info={info} />
        </div>
        <script
          type="application/ld+json"
          // Texts from the Studio must not be able to close the script.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(getBusinessData(info)).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
