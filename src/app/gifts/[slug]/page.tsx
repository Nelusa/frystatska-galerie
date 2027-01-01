import { notFound } from "next/navigation"

import { ProductDetailPage } from "@/components/products/ProductDetailPage";
import { productTypeConfigs } from "@/config/productConfigs"
import { getProductMetadata } from "@/lib/metadata"
import { getProductBySlug, getProductsByType } from "@/lib/sanity"

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props) {
  return getProductMetadata("gifts", (await params).slug)
}

export default async function GiftDetailPage({ params }: Props) {
  const { slug } = await params
  const giftItem = await getProductBySlug(slug, "gifts")

  if (!giftItem || giftItem._type !== "gifts") {
    notFound()
  }

  const relatedGifts = await getProductsByType("gifts")
  const otherGifts = relatedGifts
      .filter(item => item._id !== giftItem._id)
      .slice(0, 4)

  const breadcrumbItems = [
    { label: "Domů", href: "/" },
    { label: "Dárkové předměty", href: "/gifts" },
    { label: giftItem.title }
  ]

  return (
      <ProductDetailPage
        product={giftItem}
        relatedProducts={otherGifts}
        breadcrumbItems={breadcrumbItems}
        productTypeConfig={productTypeConfigs.gifts}
      />
  )
}
