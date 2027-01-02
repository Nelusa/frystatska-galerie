import { galleryAddress } from "@/config/businessInfo"
import { siteName, siteUrl } from "@/config/site"

import type { GalleryInfo } from "./galleryInfo"

/** In the order of GalleryInfo.openingHours. */
const days = [["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], ["Saturday"], ["Sunday"]]

const toTime = (hour: string, minute = "00") => `${hour.padStart(2, "0")}:${minute}`

/** The gallery described for search engines, see schema.org/ArtGallery. Hours nobody can read as times are left out. */
export function getBusinessData({ openingHours, phone, email }: GalleryInfo) {
  return {
    "@context": "https://schema.org",
    "@type": "ArtGallery",
    "@id": `${siteUrl}/#gallery`,
    name: siteName,
    url: siteUrl,
    telephone: phone.href.replace("tel:", ""),
    ...(email && { email }),
    address: {
      "@type": "PostalAddress",
      streetAddress: galleryAddress.street,
      postalCode: galleryAddress.postalCode,
      addressLocality: galleryAddress.locality,
      addressCountry: "CZ",
    },
    geo: { "@type": "GeoCoordinates", ...galleryAddress.position },
    openingHoursSpecification: openingHours.flatMap(({ hours }, index) =>
      [...hours.matchAll(/(\d{1,2})(?:[:.](\d{2}))?–(\d{1,2})(?:[:.](\d{2}))?/g)].map(([, fromHour, fromMinute, toHour, toMinute]) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: days[index],
        opens: toTime(fromHour, fromMinute),
        closes: toTime(toHour, toMinute),
      }))),
  }
}
