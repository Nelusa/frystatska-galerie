import { MyWall, type WallPicture } from "@/components/wall/MyWall"
import { getPaintingUrl, toPiece } from "@/lib/pieces"
import { getArtworksByCategory } from "@/lib/sanity"
import { hasSanityImage } from "@/lib/sanityImage"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Moje stěna",
  description: "Vyzkoušejte si obrazy z Fryštátské galerie nad pohovkou, postelí nebo na fotce vlastní stěny, ve správné velikosti.",
  alternates: { canonical: "/wall" },
}

export default async function WallPage() {
  const pictures = (await getArtworksByCategory()).flatMap((product): WallPicture[] => {
    const { id, href, title, artist, price, priceValue, size, isSold } = toPiece(product)
    // Without the written size nobody knows how much of the wall the picture takes.
    if (!size || isSold || !hasSanityImage(product.image)) return []
    return [{
      id, href, title, artist, price, priceValue, size,
      slug: product.slug.current,
      photo: getPaintingUrl(product.image, size, 900, product.isStraightened),
    }]
  })
  return <MyWall pictures={pictures} />
}
