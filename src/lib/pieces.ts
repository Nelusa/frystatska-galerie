import { getArtistName } from "./artist"
import { getPhotoSize, getPhotoUrl } from "./photo"
import { formatPrice, getCategoryUrl, getSavings, type AllProducts, type SanityImage } from "./sanity"
import { hasSanityImage } from "./sanityImage"

import type { FavoriteProduct } from "./favoritesStorage"

/** In centimetres. */
export interface PieceSize {
  w: number
  h: number
}

/** A piece prepared for the page, so the browser doesn't need the whole record or the CMS client. */
export interface Piece {
  id: string
  type: AllProducts["_type"]
  href: string
  title: string
  artist: string
  price: string
  /** Missing when the price is on request. */
  priceValue?: number
  originalPrice?: string
  isSold: boolean
  isPainting: boolean
  /** Only when the gallery wrote it down. Without it nobody can say how the piece fits on a wall. */
  size?: PieceSize
  /** How big it hangs on the website, always known. */
  hung: PieceSize
  photo?: string
  saved: FavoriteProduct
}

const largestHung = { w: 90, h: 86 }
const unknownSide = 56
/** A photo that nobody straightened shows a bit of the wall around the frame. This cuts most of it off. */
const loosePhotoInset = 0.035
const isSimilar = (a: number, b: number) => Math.abs(Math.log(a / b)) < Math.log(1.18)

/** Reads "59 x 78 cm (s rámem)", "59×78" and "59,5 x 78 cm". */
export function parseSize(text?: string | null): PieceSize | undefined {
  const match = text?.match(/(\d+(?:[.,]\d+)?)\s*(?:cm)?\s*[x×*]\s*(\d+(?:[.,]\d+)?)/i)
  if (!match) return undefined
  const [w, h] = match.slice(1).map(number => Number(number.replace(",", ".")))
  return w >= 5 && h >= 5 && w <= 400 && h <= 400 ? { w, h } : undefined
}

/** The written size with its sides in the order the photo shows: some people write the height first. */
export function getRealSize(dimensions?: string | null, photoRatio?: number): PieceSize | undefined {
  const size = parseSize(dimensions)
  if (!size || !photoRatio || isSimilar(size.w / size.h, photoRatio)) return size
  return isSimilar(size.h / size.w, photoRatio) ? { w: size.h, h: size.w } : size
}

function getHungSize(size?: PieceSize, photoRatio?: number): PieceSize {
  const ratio = !size || (photoRatio && !isSimilar(size.w / size.h, photoRatio))
    // The photo shows something else than the written size, a forced shape would cut the picture.
    ? photoRatio ?? 1
    : size.w / size.h
  const area = size ? size.w * size.h : unknownSide ** 2 * Math.min(ratio, 1 / ratio)
  const w = Math.sqrt(area * ratio)
  const h = w / ratio
  const scale = Math.min(1, largestHung.w / w, largestHung.h / h)
  return { w: Math.round(w * scale * 10) / 10, h: Math.round(h * scale * 10) / 10 }
}

/** The framed picture alone: a straightened photo whole, any other one without the wall around it. */
export function getPaintingUrl(image: SanityImage, hung: PieceSize, width: number, isStraightened?: boolean): string {
  return getPhotoUrl(image, width, { ratio: hung.w / hung.h, inset: isStraightened ? 0 : loosePhotoInset })
}

export function toPiece(product: AllProducts): Piece {
  const { _id, _type, title, slug, artist, price, originalPrice, inStock, image } = product
  const isPainting = _type === "artwork"
  const photo = hasSanityImage(image) ? image : undefined
  const photoSize = photo && getPhotoSize(photo)
  const photoRatio = photoSize && photoSize.width / photoSize.height
  const size = getRealSize(product.dimensions, photoRatio)
  const hung = getHungSize(size, photoRatio)

  return {
    id: _id,
    type: _type,
    href: `${getCategoryUrl(_type)}/${slug.current}`,
    // The dash stays at the end of a line, never at the beginning of the next one.
    title: title.replace(/\s+[-–]\s+/g, "\u00a0– "),
    artist: getArtistName(artist),
    price: formatPrice(price),
    ...(price && price > 0 && { priceValue: price }),
    ...(getSavings(product) > 0 && { originalPrice: formatPrice(originalPrice) }),
    isSold: inStock === false,
    isPainting,
    ...(size && { size }),
    hung,
    ...(photo && {
      photo: isPainting
        ? getPaintingUrl(photo, hung, 900, product.isStraightened)
        : getPhotoUrl(photo, 700, { ratio: 1, inset: 0.035, centerY: 0.43 }),
    }),
    saved: { _id, _type, title, slug: { current: slug.current }, artist, price, inStock },
  }
}
