export const productTypes = ["artwork", "ceramics", "glass", "gifts"] as const

export type ProductType = (typeof productTypes)[number]

export const categories: Record<ProductType, { title: string; href: string }> = {
  artwork: { title: "Obrazy", href: "/artworks" },
  ceramics: { title: "Keramika", href: "/ceramics" },
  glass: { title: "Sklo", href: "/glass" },
  gifts: { title: "Dárkové předměty", href: "/gifts" },
}

// The Studio stores values without diacritics, these are the labels it shows for them.
const subcategoryLabels: Record<string, string> = {
  krajina: "krajina",
  portret: "portrét",
  abstrakce: "abstrakce",
  zatisi: "zátiší",
  mesto: "město",
  vazy: "vázy",
  nadobi: "nádobí",
  kvetinace: "květináče",
  misy: "mísy",
  hrnky: "hrnky",
  konvice: "konvice",
  sklenice: "sklenice",
  svicny: "svícny",
  vitraze: "vitráže",
  dekorace: "dekorace",
  sety: "sety",
  sperkovnice: "šperkovnice",
  doplnky: "doplňky",
  pribory: "příbory",
  papirnictvi: "papírnictví",
}

export function getSubcategoryLabel(value: string): string {
  return subcategoryLabels[value] ?? value
}
