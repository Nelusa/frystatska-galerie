import type { ReactNode } from "react"

import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Oblíbené",
  description: "Díla, která jste si ve Fryštátské galerii uložili.",
  alternates: { canonical: "/favorites" },
  // Everyone sees their own list, there is nothing to search for.
  robots: { index: false },
}

export default function FavoritesLayout({ children }: { children: ReactNode }) {
  return children
}
