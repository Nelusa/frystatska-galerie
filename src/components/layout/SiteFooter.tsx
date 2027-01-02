import Link from "next/link"

import { galleryAddress } from "@/config/businessInfo"
import { categories, type ProductType } from "@/config/categories"
import { siteName } from "@/config/site"
import { getOpenHours, type GalleryInfo } from "@/lib/galleryInfo"

const pages = [
  { title: "O nás", href: "/about" },
  { title: "Fotky", href: "/photos" },
  { title: "Kontakt", href: "/contact" },
  { title: "Oblíbené", href: "/favorites" },
]

interface SiteFooterProps {
  filledCategories: readonly ProductType[]
  info: GalleryInfo
}

export function SiteFooter({ filledCategories, info }: SiteFooterProps) {
  const openHours = getOpenHours(info)
  const links = [
    ...filledCategories.map(type => categories[type]),
    ...(filledCategories.includes("artwork") ? [{ title: "Moje stěna", href: "/wall" }] : []),
    ...pages,
  ]

  return (
    <footer className="brown site-footer">
      <div className="wrap">
        <div>
          <p className="h3">{siteName}</p>
          <p>{galleryAddress.full}</p>
          <p>{openHours ? `Otevřeno ${openHours}` : "Teď máme zavřeno"}</p>
          <p><a
            href={info.phone.href}
            className="inline-block py-2 font-semibold underline underline-offset-4">{info.phone.display}</a></p>
        </div>
        <nav aria-label="Patička">
          <ul>
            {links.map(({ title, href }) => <li key={href}><Link href={href}>{title}</Link></li>)}
          </ul>
        </nav>
      </div>
    </footer>
  )
}
