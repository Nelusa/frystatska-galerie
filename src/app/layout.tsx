import { ReactNode } from "react";

import { Playfair_Display, Inter } from "next/font/google";

import "./globals.css";
import "./gallery-home.css";
import { PageContent } from "@/components/layout/PageContent";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getShortOpeningHours } from "@/config/businessInfo";
import { siteName, siteUrl } from "@/config/site";
import { getFilledCategories } from "@/lib/sanity";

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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${siteName} v Karviné`, template: `%s | ${siteName}` },
  description: `Obrazy, keramika a sklo místních umělců. Galerie na Fryštátské ulici v Karviné-Fryštátě, otevřeno ${getShortOpeningHours()}.`,
  openGraph: { type: "website", siteName, locale: "cs_CZ" },
  twitter: { card: "summary_large_image" },
};

interface RootLayoutProps {
  children: ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  const filledCategories = await getFilledCategories();

  return (
    <html lang="cs">
      <body
        className={`${playfair.variable} ${inter.variable} font-sans antialiased`}
      >
        <div className="relative flex min-h-screen flex-col">
          <SiteHeader filledCategories={filledCategories} />
          <PageContent>{children}</PageContent>
          <SiteFooter filledCategories={filledCategories} />
        </div>
      </body>
    </html>
  );
}
