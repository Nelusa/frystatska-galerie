import Link from "next/link"

import { galleryAddress } from "@/config/businessInfo"
import { favoritesLink, galleryLinks, offerLinks, wallLink } from "@/config/navigation"
import { siteName } from "@/config/site"
import { getOpenHours, type GalleryInfo } from "@/lib/galleryInfo"

const links = [...offerLinks, wallLink, ...galleryLinks, favoritesLink]

export function SiteFooter({ info }: { info: GalleryInfo }) {
  const openHours = getOpenHours(info)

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
