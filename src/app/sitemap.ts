import { categories } from "@/config/categories"
import { siteUrl } from "@/config/site"
import { getAllProducts, getCategoryUrl, getFilledCategories } from "@/lib/sanity"

import type { MetadataRoute } from "next"

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, filledCategories] = await Promise.all([getAllProducts(), getFilledCategories()])
  const pages = ["", "/all", ...filledCategories.map(type => categories[type].href), ...(filledCategories.includes("artwork") ? ["/wall"] : []), "/about", "/photos", "/contact"]

  return [
    ...pages.map(path => ({ url: `${siteUrl}${path}` })),
    ...products.map(({ _type, slug, _updatedAt }) => ({
      url: `${siteUrl}${getCategoryUrl(_type)}/${slug.current}`,
      lastModified: _updatedAt,
    })),
  ]
}
