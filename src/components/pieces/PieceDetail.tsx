import Image from "next/image"
import Link from "next/link"

import { Crumbs, FavoriteButton, OpenHoursSentence } from "@/components/shared"
import { categories, getSubcategoryLabel } from "@/config/categories"
import { getPhotoUrl } from "@/lib/photo"
import { getPaintingUrl, toPiece, type Piece } from "@/lib/pieces"
import { formatPrice, getSavings, urlFor, type AllProducts } from "@/lib/sanity"
import { hasSanityImage } from "@/lib/sanityImage"
import { getSignOfTitle } from "@/lib/zodiac"

import { CallAboutPiece } from "./CallAboutPiece"
import { PieceGrid } from "./PieceGrid"
import { PieceStage } from "./PieceStage"
import { Rail } from "./Rail"

interface PieceDetailProps {
  product: AllProducts
  /** Everything of the same kind, the piece itself may be among it. */
  sameKind: AllProducts[]
}

const formatSize = (text: string) => text.replace(/(\d)\s*[x*]\s*(?=\d)/gi, "$1 × ").replace(/\s+cm/g, "\u00a0cm")

export function PieceDetail({ product, sameKind }: PieceDetailProps) {
  const piece = toPiece(product)
  const { title, artist, isPainting, isSold, price, originalPrice, size, photo } = piece
  const category = categories[piece.type]
  const savings = getSavings(product)
  const image = hasSanityImage(product.image) ? product.image : undefined
  const gallery = (product.gallery ?? []).filter(hasSanityImage)
  const technique = product.technique?.trim()
  const specs = [
    { label: "Rozměry", value: product.dimensions && formatSize(product.dimensions) },
    { label: "Technika", value: technique },
    { label: "Materiál", value: product.material },
    { label: "Druh", value: product.subcategory && getSubcategoryLabel(product.subcategory) },
    { label: "Rok vzniku", value: product.year },
    { label: "Kolekce", value: product.collection },
    { label: "K jaké příležitosti", value: product.occasions?.join(", ") },
    { label: "Dárkové balení", value: product.giftWrapping && "umíme zabalit" },
  ].filter(({ value }) => value)

  const others = sameKind.filter(({ _id }) => _id !== product._id).map(toPiece)
  const fromAuthor = isPainting && artist ? others.filter(other => other.artist === artist) : []
  // The other tile with the same sign goes first.
  const sign = getSignOfTitle(title)
  const isSameSign = (other: Piece) => Number(sign !== undefined && getSignOfTitle(other.title) === sign)
  const related = fromAuthor.length > 1 ? fromAuthor : others.sort((a, b) => isSameSign(b) - isSameSign(a)).slice(0, 6)

  return (
    <article>
      <div className="wrap pb-3"><Crumbs items={[{ label: category.title, href: category.href }, { label: title }]} /></div>
      <div className="detail">
        <PieceStage
          piece={piece}
          largePhoto={image && (isPainting
            ? getPaintingUrl(image, piece.hung, 2000, product.isStraightened)
            : getPhotoUrl(image, 2000, { ratio: 1, inset: 0.035, centerY: 0.43 }))}
          sizeText={product.dimensions && formatSize(product.dimensions).replace(/\(s rámem\)/i, "i\u00a0s\u00a0rámem")} />

        <div className="wrap detail-text">
          <h1 className="h1">{title}</h1>
          {(artist || technique) && <p className="detail-by">{[artist, technique?.toLocaleLowerCase("cs")].filter(Boolean).join(", ")}</p>}
          <div className="detail-price">
            <p className="figure">{isSold ? "Prodáno" : price}</p>
            {!isSold && originalPrice && <p className="soft">
              <s><span className="sr-only">původně </span>{originalPrice}</s>, ušetříte {formatPrice(savings)}
            </p>}
          </div>

          <section
            aria-label="Zájem o dílo"
            className="detail-call">
            <p>
              {isSold
                ? "Tohle dílo už je prodané. Zavolejte nám, rádi poradíme, co podobného v galerii máme."
                : "Líbí se vám? Zavolejte nám a domluvte si prohlídku nebo rezervaci."}
              <OpenHoursSentence />
            </p>
            <CallAboutPiece subject={title} />
          </section>
          <div className="detail-links">
            {isPainting && size && photo && !isSold && <Link
              className="link"
              href={`/wall?obraz=${encodeURIComponent(product.slug.current)}`}>Přidat na moji stěnu</Link>}
            <Link
              className="link"
              href="/contact">Kudy k&nbsp;nám</Link>
            <FavoriteButton
              product={piece.saved}
              showText />
          </div>

          <div className="detail-more">
            {product.description && <p className="prose">{product.description}</p>}
            {specs.length > 0 && <dl className="specs">
              {specs.map(({ label, value }) => <div key={label}><dt className="soft">{label}</dt><dd>{value}</dd></div>)}
            </dl>}
            {gallery.length > 0 && <div className="more-photos">
              {gallery.map((photo, index) => (
                <a
                  key={index}
                  href={urlFor(photo).width(2400).url()}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Zvětšit fotku: ${title}, detail ${index + 1} (nová karta)`}>
                  <Image
                    src={urlFor(photo).width(300).height(300).url()}
                    alt=""
                    width={150}
                    height={150} />
                </a>
              ))}
            </div>}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section
          className="related"
          aria-labelledby="related-title">
          <h2
            id="related-title"
            className="wrap h2">{fromAuthor.length > 1 ? "Od stejného autora" : `Další ${category.title.toLocaleLowerCase("cs")}`}</h2>
          {isPainting ? <Rail
            pieces={related}
            isSmall /> : <div className="wrap"><PieceGrid pieces={related} /></div>}
        </section>
      )}
    </article>
  )
}
