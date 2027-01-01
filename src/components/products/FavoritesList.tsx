"use client"

import { Fragment, useState } from "react";

import { Heart, Trash2 } from "lucide-react"
import Link from "next/link"

import { ProductCard } from "@/components/products/ProductCard"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Text } from "@/components/ui/text"
import { matchFavorites, type FavoriteProduct } from "@/lib/favoritesStorage"
import { getCategoryUrl } from "@/lib/sanity";
import { useFavorites } from "@/lib/useFavorites"

interface FavoritesListProps {
  /** What the gallery offers now. The browser keeps a copy from the day a piece was saved. */
  products: FavoriteProduct[]
}

export function FavoritesList({ products }: FavoritesListProps) {
  const { favorites, addToFavorites, removeFromFavorites, clearFavorites, isLoaded } = useFavorites()
  const [cleared, setCleared] = useState<FavoriteProduct[]>([])
  const { current, missing } = matchFavorites(favorites, products)

  const clearAll = () => {
    setCleared(favorites)
    clearFavorites()
  }
  const undoClear = () => {
    cleared.forEach(addToFavorites)
    setCleared([])
  }

  if (!isLoaded) {
    return (
      <div className="container px-4 md:px-6 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <Text
              variant="body1"
              color="neutral">Načítání...</Text>
          </div>
        </div>
      </div>
    )
  }

  const breadcrumbItems = [
    { label: "Domů", href: "/" },
    { label: "Oblíbené" }
  ]

  return (
    <div className="container px-4 md:px-6 py-8">
      <Breadcrumb className="mb-8">
        <BreadcrumbList>
          {breadcrumbItems.map((item, index) => (
            <Fragment key={index}>
              {index > 0 && <BreadcrumbSeparator />}
              <BreadcrumbItem>
                {item.href ? (
                  <BreadcrumbLink asChild>
                    <Link href={item.href}>{item.label}</Link>
                  </BreadcrumbLink>
                ) : (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                )}
              </BreadcrumbItem>
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <Heart className="h-8 w-8 text-red-500" />
          <div>
            <Text
              as="h1"
              variant="h1">Oblíbené produkty</Text>
            <Text
              variant="body1"
              color="neutral">
              {favorites.length === 0
                ? "Zatím nemáte žádné oblíbené produkty"
                : `${favorites.length} ${favorites.length === 1 ? "produkt" : favorites.length < 5 ? "produkty" : "produktů"}`
              }
            </Text>
          </div>
        </div>
        {favorites.length > 0 && (
          <Button
            variant="outline"
            onClick={clearAll}>
            <Trash2 className="h-4 w-4 mr-2" />
            Vymazat vše
          </Button>
        )}
      </div>

      <div role="status">
        {cleared.length > 0 && favorites.length === 0 && (
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-lg border bg-card p-4">
            <Text variant="body1">Oblíbené jsou vymazané.</Text>
            <Button
              autoFocus
              variant="outline"
              onClick={undoClear}>Vrátit zpět</Button>
          </div>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="text-center py-16">
          <Heart className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <Text
            as="h2"
            variant="h4"
            className="mb-2">Žádné oblíbené produkty</Text>
          <Text
            variant="body1"
            color="neutral"
            className="mb-6">
            Zatím jste si neuložili žádné produkty do oblíbených.
          </Text>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button asChild><Link href="/artworks">Procházet obrazy</Link></Button>
            <Button
              asChild
              variant="outline"><Link href="/ceramics">Procházet keramiku</Link></Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <h2 className="sr-only">Uložená díla</h2>
          {current.map((product) => (
            <ProductCard
              key={product._id}
              item={product}
              basePath={getCategoryUrl(product._type)}
              variant="grid"
            />
          ))}
        </div>
      )}

      {missing.length > 0 && (
        <section
          aria-labelledby="missing-title"
          className="mt-12 border-t pt-8">
          <Text
            id="missing-title"
            as="h2"
            variant="h4"
            className="mb-2">Tohle už v nabídce není</Text>
          <ul className="divide-y">
            {missing.map((product) => (
              <li
                key={product._id}
                className="flex items-center justify-between gap-4 py-2">
                <span>{[product.title, product.artist].filter(Boolean).join(", ")}</span>
                <Button
                  variant="ghost"
                  aria-label={`Odebrat z oblíbených: ${product.title}`}
                  onClick={() => removeFromFavorites(product._id)}>Odebrat</Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
