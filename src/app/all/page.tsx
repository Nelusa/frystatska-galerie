import { PieceListPage } from "@/components/pieces/PieceListPage"
import { categories, productTypes } from "@/config/categories"
import { toPiece } from "@/lib/pieces"
import { getAllProducts } from "@/lib/sanity"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Celá nabídka",
  description: "Všechny obrazy a keramika, které Fryštátská galerie v Karviné právě nabízí, i s cenami.",
  alternates: { canonical: "/all" },
}

export default async function AllProductsPage() {
  const pieces = (await getAllProducts()).map(toPiece)
  const sections = productTypes
    .map(type => ({ ...categories[type], pieces: pieces.filter(piece => piece.type === type) }))
    .filter(section => section.pieces.length > 0)

  return (
    <PieceListPage
      title="Celá nabídka"
      description="Všechno, co máme právě na webu. V galerii toho uvidíte víc."
      pieces={pieces}
      sections={sections} />
  )
}
