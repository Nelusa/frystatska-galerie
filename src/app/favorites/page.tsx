import { FavoritesList } from "@/components/products/FavoritesList"
import { getAllProducts } from "@/lib/sanity"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Oblíbené",
  description: "Díla, která jste si ve Fryštátské galerii uložili.",
  alternates: { canonical: "/favorites" },
  // Everyone sees their own list, there is nothing to search for.
  robots: { index: false },
}

export default async function FavoritesPage() {
  return <FavoritesList products={await getAllProducts()} />
}
