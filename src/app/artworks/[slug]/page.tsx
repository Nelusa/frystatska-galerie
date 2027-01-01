import { notFound } from "next/navigation"

import { ProductDetailPage } from "@/components/products/ProductDetailPage";
import { productTypeConfigs } from "@/config/productConfigs"
import { getProductMetadata } from "@/lib/metadata"
import { getProductBySlug, getProductsByType } from "@/lib/sanity"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  return getProductMetadata("artwork", (await params).slug)
}

export default async function ArtworkDetailPage({ params }: Props) {
  const { slug } = await params
  const artwork = await getProductBySlug(slug, "artwork")

  if (!artwork || artwork._type !== "artwork") {
    notFound()
  }

  const relatedArtworks = await getProductsByType("artwork")
  const otherArtworks = relatedArtworks
      .filter(item => item._id !== artwork._id)
      .slice(0, 4)

  const breadcrumbItems = [
    { label: "Domů", href: "/" },
    { label: "Obrazy", href: "/artworks" },
    { label: artwork.title }
  ]

  return (
      <ProductDetailPage
        product={artwork}
        relatedProducts={otherArtworks}
        breadcrumbItems={breadcrumbItems}
        productTypeConfig={productTypeConfigs.artwork}
      />
  )
}
