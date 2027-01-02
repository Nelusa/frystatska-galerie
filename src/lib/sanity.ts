import { cache } from "react"

import { createClient } from "@sanity/client"
import imageUrlBuilder from "@sanity/image-url"

import { productTypes, type ProductType } from "@/config/categories"

import { parseGalleryInfo, type GalleryInfo } from "./galleryInfo"

import type { SanityImageSource } from "@sanity/image-url/lib/types/types"

// ========== SANITY KLIENT ==========

export const client = createClient({
  projectId: "lbgdxh20",
  dataset: "production",
  useCdn: false,
  perspective: "published",
  apiVersion: "2025-06-16",
})

const builder = imageUrlBuilder(client)

export function urlFor(source: SanityImageSource) {
  return builder.image(source)
}

// ========== SDÍLENÉ GROQ BLOKY ==========

const categorySelect = `
  "category": select(
    _type == "artwork" => "obrazy",
    _type == "ceramics" => "keramika",
    _type == "glass" => "sklo",
    _type == "gifts" => "darkove-predmety"
  )
`

const productFields = `
  _id,
  _type,
  _updatedAt,
  title,
  slug,
  description,
  image,
  gallery,
  price,
  originalPrice,
  artist,
  technique,
  dimensions,
  material,
  year,
  subcategory,
  featured,
  inStock,
  published,
  giftWrapping,
  occasions,
  collection,
  // The Studio keeps the photo as it was taken next to the straightened one.
  "isStraightened": straightenedPhoto == image.asset._ref,
  ${categorySelect}
`

const soldLast = "select(inStock == false => 1, 0) asc"

// ========== TYPY ==========

export interface SanityImage {
  _type: "image"
  alt?: string
  asset: {
    _ref: string
    _type: "reference"
  }
  hotspot?: { x: number; y: number; height: number; width: number }
  crop?: { top: number; bottom: number; left: number; right: number }
}

export interface BaseArtwork {
  _id: string
  _type: string
  _updatedAt?: string
  title: string
  slug: { current: string }
  description?: string
  image: SanityImage
  gallery?: SanityImage[]
  price?: number | null
  originalPrice?: number
  artist?: string
  technique?: string
  dimensions?: string
  material?: string
  year?: number
  subcategory?: string
  featured?: boolean
  inStock?: boolean
  published: boolean
  giftWrapping?: boolean
  occasions?: string[]
  collection?: string
  isStraightened?: boolean
  category: string
}

export interface Artwork extends BaseArtwork {
  _type: "artwork"
}
export interface Ceramics extends BaseArtwork {
  _type: "ceramics"
}
export interface Glass extends BaseArtwork {
  _type: "glass"
}
export interface Gifts extends BaseArtwork {
  _type: "gifts"
  giftWrapping: boolean
  occasions?: string[]
}

export type AllProducts = Artwork | Ceramics | Glass | Gifts

/** Everything is optional, an empty field keeps the text from studio/websiteDefaults. */
export interface HomepageContent {
  hero?: { title?: string; subtitle?: string }
  aboutSection?: { title?: string; text?: string; image?: SanityImage }
  ctaSection?: { title?: string; description?: string }
}

// ========== GROQ DOTAZY ==========

export const queries = {
  allProducts: `
    *[_type in ["artwork", "ceramics", "glass", "gifts"] && published == true && defined(slug.current) && slug.current != ""]
    | order(${soldLast}, _createdAt desc) {
      ${productFields}
    }
  `,
  productsByType: `
    *[_type == $type && published == true && defined(slug.current) && slug.current != ""]
    | order(${soldLast}, _createdAt desc) {
      ${productFields}
    }
  `,
  filledCategories: `
    array::unique(*[_type in ["artwork", "ceramics", "glass", "gifts"] && published == true && defined(slug.current) && slug.current != ""]._type)
  `,
  featuredProducts: `
    *[_type in ["artwork", "ceramics", "glass", "gifts"] && featured == true && published == true && defined(slug.current) && slug.current != ""]
    | order(${soldLast}, _createdAt desc) {
      ${productFields}
    }
  `,
  productBySlug: `
    *[_type in ["artwork", "ceramics", "glass", "gifts"] && slug.current == $slug && (!defined($type) || _type == $type) && published == true][0] {
      ${productFields}
    }
  `,
  homepageContent: `
    *[_id == "homepageContent"][0] { hero, aboutSection, ctaSection }
  `,
  galleryInfo: `
    *[_id == "galleryInfo"][0]
  `,
  lastChange: `
    *[_type in ["artwork", "ceramics", "glass", "gifts", "galleryInfo", "homepageContent"]] | order(_updatedAt desc)[0]._updatedAt
  `,
  searchProducts: `
    *[
      _type in ["artwork", "ceramics", "glass", "gifts"] &&
      published == true &&
      (
        title match $term ||
        description match $term ||
        artist match $term ||
        material match $term
      )
    ] | order(_createdAt desc) {
      ${productFields}
    }
  `
}

// ========== FETCH FUNKCE ==========

export async function getAllProducts(): Promise<AllProducts[]> {
  return client.fetch(queries.allProducts)
}
/** Categories that have something to show. The website never links to the empty ones. */
export const getFilledCategories = cache(async (): Promise<ProductType[]> => {
  try {
    const filled: unknown = await client.fetch(queries.filledCategories)
    const types = productTypes.filter(type => Array.isArray(filled) && filled.includes(type))
    return types.length > 0 ? types : [...productTypes]
  } catch {
    // The header is on every page, so an unreachable CMS must not take the whole website down.
    return [...productTypes]
  }
})
export async function getProductsByType(type: string): Promise<AllProducts[]> {
  return client.fetch(queries.productsByType, { type })
}
export async function getArtworksByCategory(): Promise<Artwork[]> {
  return client.fetch(queries.productsByType, { type: "artwork" })
}
export async function getCeramics(): Promise<Ceramics[]> {
  return client.fetch(queries.productsByType, { type: "ceramics" })
}
export async function getGlass(): Promise<Glass[]> {
  return client.fetch(queries.productsByType, { type: "glass" })
}
export async function getGifts(): Promise<Gifts[]> {
  return client.fetch(queries.productsByType, { type: "gifts" })
}
export async function getFeaturedProducts(): Promise<AllProducts[]> {
  return client.fetch(queries.featuredProducts)
}
export async function getFeaturedArtworks(): Promise<AllProducts[]> {
  return client.fetch(queries.featuredProducts)
}
export const getProductBySlug = cache((slug: string, type?: AllProducts["_type"]): Promise<AllProducts | null> =>
  client.fetch(queries.productBySlug, { slug, type: type ?? null }))
export async function getArtworkBySlug(slug: string): Promise<AllProducts | null> {
  return getProductBySlug(slug, "artwork")
}
export async function getHomepageContent(): Promise<HomepageContent | null> {
  return client.fetch(queries.homepageContent)
}
/** Hours, phone and notice. An unreachable CMS must not take the whole website down. */
export const getGalleryInfo = cache(async (): Promise<GalleryInfo> =>
  parseGalleryInfo(await client.fetch<unknown>(queries.galleryInfo).catch(() => null)))
export async function searchProducts(searchTerm: string): Promise<AllProducts[]> {
  return client.fetch(queries.searchProducts, { term: `${searchTerm}*` })
}

// ========== HELPER FUNKCE ==========

function hasPrice(price?: number | null): price is number {
  return typeof price === "number" && price > 0
}

/** A missing or zero price means it has not been set yet, not that the piece is free. */
export function formatPrice(price?: number | null): string {
  if (!hasPrice(price)) return "Cena na dotaz"
  return new Intl.NumberFormat("cs-CZ", {
    style: "currency",
    currency: "CZK",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

/** How much the customer saves, 0 when there is no real discount. */
export function getSavings({ price, originalPrice }: { price?: number | null; originalPrice?: number | null }): number {
  return hasPrice(price) && hasPrice(originalPrice) && originalPrice > price ? originalPrice - price : 0
}

export function truncateText(text: string, maxLength: number): string {
  return text.length <= maxLength ? text : text.substring(0, maxLength).trim() + "..."
}

export function getCategoryName(type: string): string {
  const categoryNames = {
    "artwork": "obrazy",
    "ceramics": "keramika",
    "glass": "sklo",
    "gifts": "darkove-predmety"
  }
  return categoryNames[type as keyof typeof categoryNames] || type
}

export function getCategoryUrl(type: string): string {
  return ({ artwork: "/artworks", ceramics: "/ceramics", glass: "/glass", gifts: "/gifts" } as Record<string, string>)[type] || "/all"
}
