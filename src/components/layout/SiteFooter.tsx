import Link from "next/link"

import { galleryAddress } from "@/config/businessInfo"
import { categories, type ProductType } from "@/config/categories"
import { siteName } from "@/config/site"
import { getOpenHours, type GalleryInfo } from "@/lib/galleryInfo"

const pages = [
  { title: "O nás", href: "/about" },
  { title: "Fotky", href: "/photos" },
  { title: "Kontakt", href: "/contact" },
]

interface SiteFooterProps {
  filledCategories: readonly ProductType[]
  info: GalleryInfo
}

export function SiteFooter({ filledCategories, info }: SiteFooterProps) {
  const openHours = getOpenHours(info)
  const links = [...filledCategories.map(type => categories[type]), ...pages]

  return (
    <footer className="border-t text-sm">
      <div className="container flex flex-col gap-6 px-4 py-10 md:flex-row md:items-start md:justify-between md:px-6">
        <div className="space-y-1">
          <p className="font-heading text-lg font-semibold">{siteName}</p>
          <p className="text-muted-foreground">{galleryAddress.full}</p>
          <p className="text-muted-foreground">{openHours ? `Otevřeno ${openHours}` : "Teď máme zavřeno"}</p>
          <p>
            <a
              href={info.phone.href}
              className="inline-block py-2 font-medium underline underline-offset-4">{info.phone.display}</a>
          </p>
        </div>
        <nav aria-label="Patička">
          <ul className="flex flex-wrap gap-x-6">
            {links.map(({ title, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-block py-2 hover:underline underline-offset-4">{title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
