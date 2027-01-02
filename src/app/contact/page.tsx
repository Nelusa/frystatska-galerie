import { OpeningHours } from "@/components/shared"
import { galleryAddress, getEmailLink } from "@/config/businessInfo"
import { shortPhone } from "@/lib/galleryInfo"
import { getGalleryInfo } from "@/lib/sanity"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Adresa, telefon, otevírací doba a cesta do Fryštátské galerie v Karviné.",
  alternates: { canonical: "/contact" },
}

const directions = [
  {
    title: "Pěšky z náměstí",
    description: "Z Masarykova náměstí jděte ulicí Fryštátskou, asi po 550 metrech nás uvidíte po levé straně.",
  },
  {
    title: "Autobusem",
    description: "Nejbližší zastávka je Fryštát, Univerzita. Jezdí sem linky 511, 512 a 515.",
  },
  {
    title: "Autem",
    description: "Zaparkovat se dá přímo na ulici Fryštátské. Parkování je v centru většinou placené.",
  },
]

const mapQuery = encodeURIComponent(galleryAddress.full)

export default async function ContactsPage() {
  const info = await getGalleryInfo()
  const { phone, email } = info

  return (
    <div className="wrap page">
      <section className="spread !items-start">
        <div>
          <h1 className="h1">Kontakt</h1>
          <p className="figure pt-8"><a href={phone.href}>{shortPhone(phone)}</a></p>
          {email && <p className="pt-3"><a
            className="link break-all"
            href={getEmailLink(email)}>{email}</a></p>}
          <address className="pt-5 not-italic">{galleryAddress.street}<br />{galleryAddress.city}</address>
          <div className="max-w-[440px] pt-6"><OpeningHours info={info} /></div>
          <a
            className="button mt-8"
            href={phone.href}>Zavolat do galerie</a>
        </div>
        <div>
          <iframe
            className="map"
            src={`https://maps.google.com/maps?q=${mapQuery}&output=embed`}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Fryštátská galerie na mapě" />
          <a
            className="link mt-2"
            href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
            target="_blank"
            rel="noopener noreferrer">Otevřít v Mapách Google</a>
        </div>
      </section>

      <section className="pt-16 min-[900px]:pt-24">
        <h2 className="h2 pb-8">Kudy k&nbsp;nám</h2>
        <dl className="facts max-w-[820px]">
          {directions.map(({ title, description }) => <div key={title}><dt>{title}</dt><dd className="soft">{description}</dd></div>)}
        </dl>
      </section>
    </div>
  )
}
