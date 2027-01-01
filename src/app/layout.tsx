import { ReactNode } from "react";

import { Playfair_Display, Inter } from "next/font/google";

import "./globals.css";
import "./gallery-home.css";
import { PageContent } from "@/components/layout/PageContent";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getFilledCategories } from "@/lib/sanity";

import type { Metadata } from "next";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

// Published CMS changes appear without rebuilding the website.
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Fryštátská galerie",
  description: "Galerie umění a dárkových předmětů ve Fryštátě",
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
        </div>
      </body>
    </html>
  );
}
