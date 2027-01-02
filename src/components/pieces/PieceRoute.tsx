import { notFound } from "next/navigation"

import type { ProductType } from "@/config/categories"
import { getProductBySlug, getProductsByType } from "@/lib/sanity"

import { PieceDetail } from "./PieceDetail"

/** The page of one piece is the same for every kind, only the address differs. */
export async function PieceRoute({ type, params }: { type: ProductType; params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const product = await getProductBySlug(slug, type)
  if (!product || product._type !== type) notFound()
  return <PieceDetail
    product={product}
    sameKind={await getProductsByType(type)} />
}
