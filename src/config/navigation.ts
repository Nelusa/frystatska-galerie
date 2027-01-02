import { categories, productTypes } from "./categories"

interface NavigationLink {
  title: string
  /** For places where the whole name doesn't fit. */
  short?: string
  href: string
}

/** What can be bought. An empty category stays here too, its page says how to find out what the gallery has. */
export const offerLinks: NavigationLink[] = productTypes.map(type => ({
  ...categories[type],
  ...(type === "gifts" && { short: "Dárky" }),
}))

export const wallLink: NavigationLink = { title: "Moje stěna", href: "/wall" }

export const galleryLinks: NavigationLink[] = [
  { title: "O nás", href: "/about" },
  { title: "Fotky", href: "/photos" },
  { title: "Kontakt", href: "/contact" },
]

export const favoritesLink: NavigationLink = { title: "Oblíbené", href: "/favorites" }
