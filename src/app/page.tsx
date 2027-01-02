import Image from "next/image"
import Link from "next/link"

import { AuthorList, type AuthorPicture } from "@/components/home/AuthorList"
import { ZodiacShelf, type SignPieces } from "@/components/home/ZodiacShelf"
import { EveningSection } from "@/components/pieces/EveningSection"
import { PieceGrid } from "@/components/pieces/PieceGrid"
import { Rail } from "@/components/pieces/Rail"
import { OpeningHours } from "@/components/shared"
import { categories } from "@/config/categories"
import { countPaintings } from "@/lib/countPaintings"
import { shortPhone } from "@/lib/galleryInfo"
import { getPhotoUrl } from "@/lib/photo"
import { toPiece, type Piece } from "@/lib/pieces"
import { getAllProducts, getGalleryInfo, getHomepageContent, type AllProducts } from "@/lib/sanity"
import { hasSanityImage } from "@/lib/sanityImage"
import { getSignOfTitle, getSignOrder } from "@/lib/zodiac"

import { homepageDefaults } from "../../studio/websiteDefaults"

import type { Metadata } from "next"

export const metadata: Metadata = { alternates: { canonical: "/" } }

/** One picture from each author, those with more pictures first. */
function getAuthors(products: AllProducts[]): AuthorPicture[] {
  const authors = new Map<string, AuthorPicture & { count: number }>()
  for (const product of products) {
    const { artist, title, price, href, isSold } = toPiece(product)
    if (!artist || isSold || !hasSanityImage(product.image)) continue
    const known = authors.get(artist)
    if (known) known.count += 1
    // Close enough to see the painting itself without the frame.
    else authors.set(artist, { author: artist, title, price, href, photo: getPhotoUrl(product.image, 1280, { ratio: 1, inset: 0.16 }), count: 1 })
  }
  return [...authors.values()].sort((a, b) => b.count - a.count).slice(0, 6)
}

function getSigns(ceramics: Piece[]): SignPieces[] {
  const signs = new Map<string, SignPieces>()
  // Small tiles first, they fill their photo.
  for (const piece of [...ceramics].sort((a, b) => a.hung.w - b.hung.w)) {
    const name = getSignOfTitle(piece.title)
    if (!name || !piece.photo || piece.isSold) continue
    const sign = signs.get(name) ?? { name, photo: piece.photo, pieces: [] }
    sign.pieces.push({ id: piece.id, label: piece.title, href: piece.href })
    signs.set(name, sign)
  }
  return [...signs.values()].sort((a, b) => getSignOrder(a.name) - getSignOrder(b.name))
}

function getToday() {
  const parts = new Intl.DateTimeFormat("en", { timeZone: "Europe/Prague", day: "numeric", month: "numeric" }).formatToParts(new Date())
  const read = (type: "day" | "month") => Number(parts.find(part => part.type === type)?.value)
  return { day: read("day"), month: read("month") }
}

export default async function Home() {
  const [products, content, info] = await Promise.all([getAllProducts(), getHomepageContent(), getGalleryInfo()])
  // What the gallery recommends comes first.
  const recommended = [...products].sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false))
  const ofType = (type: AllProducts["_type"]) => recommended.filter(product => product._type === type)
  const paintings = ofType("artwork")
  const ceramics = ofType("ceramics").map(toPiece)
  const signs = getSigns(ceramics)
  const authors = getAuthors(paintings)
  const hasZodiac = signs.length > 5
  const shelves = (["ceramics", "glass", "gifts"] as const).filter(type => type !== "ceramics" || !hasZodiac)

  return (
    <>
      <section
        className="wrap hero"
        aria-labelledby="gallery-title">
        <div className="hero-text">
          <h1
            id="gallery-title"
            className="h1">{content?.hero?.title || homepageDefaults.hero.title}</h1>
          <p className="lead">{content?.hero?.subtitle || homepageDefaults.hero.subtitle}</p>
          <div className="actions">
            <Link
              className="button"
              href="/artworks">Prohlédnout obrazy</Link>
            <Link
              className="link"
              href="/contact">Kudy k&nbsp;nám</Link>
          </div>
        </div>
        <div className="hero-photo">
          <Image
            src="/gallery/gallery-11.jpg"
            alt="Stěna Fryštátské galerie s obrazy a keramikou"
            fill
            priority
            sizes="(max-width: 899px) 120vw, 65vw" />
        </div>
      </section>

      {paintings.length > 0 && (
        <EveningSection
          title="Obrazy"
          more={{ label: paintings.length > 4 ? `Všech ${countPaintings(paintings.length)}` : "Všechny obrazy", href: "/artworks" }}
          also={{ label: "Vyzkoušet obrazy na vlastní stěně", href: "/wall" }}>
          <Rail pieces={paintings.slice(0, 16).map(toPiece)} />
        </EveningSection>
      )}

      {hasZodiac && <ZodiacShelf
        signs={signs}
        today={getToday()}
        more={{ label: "Všechna keramika", href: "/ceramics" }} />}

      {shelves.map(type => {
        const pieces = ofType(type).slice(0, 6).map(toPiece)
        return pieces.length > 0 && (
          <section
            key={type}
            className="wrap page"
            aria-labelledby={`${type}-title`}>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 pb-8">
              <h2
                id={`${type}-title`}
                className="h2">{categories[type].title}</h2>
              <Link
                className="link"
                href={categories[type].href}>Celá nabídka</Link>
            </div>
            <PieceGrid pieces={pieces} />
          </section>
        )
      })}

      {authors.length > 1 && <AuthorList authors={authors} />}

      <section
        className="brown visit"
        aria-labelledby="visit-title">
        <div className="visit-photo">
          <Image
            src="/gallery/gallery-15.jpg"
            alt="Obrazy a keramika uvnitř galerie"
            fill
            sizes="(max-width: 899px) 100vw, 40vw" />
        </div>
        <div className="visit-text">
          <h2
            id="visit-title"
            className="h2">{content?.ctaSection?.title || <>Fryštátská&nbsp;57,<br />Karviná</>}</h2>
          {content?.ctaSection?.description && <p className="visit-note">{content.ctaSection.description}</p>}
          <div className="visit-row">
            <OpeningHours info={info} />
            <a
              className="button"
              href={info.phone.href}>Zavolat {shortPhone(info.phone)}</a>
          </div>
        </div>
      </section>
    </>
  )
}
