import { categories, type ProductType } from "@/config/categories"
import { siteName } from "@/config/site"

import { getArtistName } from "./artist"
import { formatPrice, getFilledCategories, getProductBySlug, truncateText, urlFor } from "./sanity"
import { hasSanityImage } from "./sanityImage"

import type { Metadata } from "next"

/** An empty category stays out of search results until it has something to show. */
export async function getCategoryMetadata(type: ProductType, description: string): Promise<Metadata> {
  const { title, href } = categories[type]
  const isFilled = (await getFilledCategories()).includes(type)
  return {
    title,
    description,
    alternates: { canonical: href },
    ...(isFilled ? {} : { robots: { index: false } }),
  }
}

export async function getProductMetadata(type: ProductType, slug: string): Promise<Metadata> {
  const product = await getProductBySlug(slug, type)
  if (!product) return {}

  const title = [product.title, getArtistName(product.artist)].filter(Boolean).join(", ")
  const details = [product.technique, product.dimensions, formatPrice(product.price)].filter(Boolean).join(", ")
  return {
    title,
    description: truncateText(`${details}. ${product.description ?? ""}`.trim(), 155),
    alternates: { canonical: `${categories[type].href}/${product.slug.current}` },
    // Without a photo of its own the page keeps the picture of the gallery from the layout.
    ...(hasSanityImage(product.image) && {
      openGraph: {
        type: "website",
        siteName,
        locale: "cs_CZ",
        images: [{
          // The whole piece with margins. Without ignoreImageParams the library crops it to the shape first.
          url: urlFor(product.image).ignoreImageParams().width(1200).height(630).fit("fill").bg("f7f1e7").format("jpg").url(),
          width: 1200,
          height: 630,
          alt: product.title,
        }],
      },
    }),
  }
}
