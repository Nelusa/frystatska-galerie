import { ProductPage } from "@/components/products/ProductPage"
import { getAllProducts } from "@/lib/sanity"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Celá nabídka",
  description: "Všechny obrazy a keramika, které Fryštátská galerie v Karviné právě nabízí, i s cenami.",
  alternates: { canonical: "/all" },
}

export default async function AllProductsPage() {
  const allProducts = await getAllProducts()

  return (
    <ProductPage
      items={allProducts}
      title="Všechna díla"
      description="Kompletní kolekce všech uměleckých děl a řemeslných výrobků v naší galerii. Objevte jedinečné kousky od místních umělců."
      ctaTitle="Zajímá vás některé z děl?"
      ctaDescription="Kontaktujte nás pro více informací, možnost osobní prohlídky nebo rezervace vybraného díla."
    />
  )
}
