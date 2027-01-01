"use client"

import Image from "next/image"
import Link from "next/link"

import { Badge } from "@/app/hooks/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FavoriteButton } from "@/components/ui/favorite-button"
import { Text } from "@/components/ui/text"
import { getSubcategoryLabel } from "@/config/categories"
import type { FavoriteProduct } from "@/lib/favoritesStorage"
import { urlFor, formatPrice, getSavings } from "@/lib/sanity"
import { hasSanityImage } from "@/lib/sanityImage"
import { cn } from "@/lib/utils";

interface ProductCardProps {
  item: FavoriteProduct
  basePath: string
  variant?: "featured" | "grid"
}

export function ProductCard({ item, basePath, variant = "grid" }: ProductCardProps) {
  const aspectRatio = variant === "featured" ? "aspect-[4/3]" : "aspect-[3/4]"
  const iconSize = "h-10 w-10"
  const detailUrl = `${basePath}/${item.slug.current}`

  return (
      <div className="block relative group">
        <Link
          href={detailUrl}
          aria-label={`Zobrazit detail: ${item.title}`}
          className="absolute inset-0 z-10 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" />
        <Card className="overflow-hidden group-hover:shadow-md transition-shadow duration-200 cursor-pointer relative">
          <div className={cn(aspectRatio, "relative overflow-hidden bg-muted/30 flex items-center justify-center")}>
          {hasSanityImage(item.image) ? (
              <Image
                src={urlFor(item.image).width(variant === "featured" ? 800 : 600).url()}
                alt={item.title}
                width={variant === "featured" ? 800 : 600}
                height={variant === "featured" ? 600 : 800}
                sizes={variant === "featured" ? "(max-width: 767px) 100vw, 50vw" : "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"}
                className="object-contain w-full h-full transition-transform duration-200 group-hover:scale-[1.025]"
              />
          ) : (
              <div className="w-full h-full bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <Text
                    variant="body2"
                    color="neutral"
                    className="mb-2">{variant === "featured" ? `Obrázek: ${item.title}` : item.title}</Text>
                  <Text
                    variant="caption"
                    color="neutral">{item.dimensions}</Text>
                </div>
              </div>
          )}

          <div className={cn("absolute flex flex-col gap-1", variant === "featured" ? "top-4 left-4" : "top-3 left-3")}>
            {item.featured && (
                <Badge
                  variant="secondary"
                  className={variant === "featured" ? "" : "text-xs"}>
                  Doporučeno
                </Badge>
            )}
            {item.inStock === false && (
                <Badge
                  variant="destructive"
                  className={variant === "featured" ? "" : "text-xs"}>
                  Prodáno
                </Badge>
            )}
          </div>

          <div className={cn("absolute z-20", variant === "featured" ? "top-4 right-4" : "top-3 right-3")}>
            <FavoriteButton
              product={item}
              variant="default"
              size="icon"
              className={cn(iconSize, "bg-background hover:bg-muted text-primary shadow-sm")}
            />
          </div>
        </div>

        <CardHeader className={variant === "featured" ? "" : "pb-2"}>
          <div className={variant === "featured" ? "flex justify-between items-start" : ""}>
            <div>
              <CardTitle className={cn("font-heading line-clamp-1", variant === "featured" ? "text-xl" : "text-lg")}>
                {item.title}
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                {[item.artist, item.year].filter(Boolean).join(" • ")}
              </CardDescription>
            </div>
            {variant === "featured" && (
                <div className="text-right">
                  <Text
                    as="p"
                    variant="h5"
                    color="primary">{formatPrice(item.price)}</Text>
                  {item.subcategory && (
                      <Badge
                        variant="outline"
                        className="text-xs lowercase">{getSubcategoryLabel(item.subcategory)}</Badge>
                  )}
                </div>
            )}
          </div>
        </CardHeader>

        <CardContent className={variant === "featured" ? "" : "pt-0"}>
          {variant === "grid" && (
              <>
                <div className="flex justify-between items-center mb-3">
                  <div className="flex flex-col">
                    <Text
                      as="p"
                      variant="h5"
                      color="primary"
                      className="font-bold">{formatPrice(item.price)}</Text>
                    {getSavings(item) > 0 && (
                        <Text
                          variant="caption"
                          color="neutral"
                          className="line-through">
                          {formatPrice(item.originalPrice)}
                        </Text>
                    )}
                  </div>
                  {item.subcategory && (
                      <Badge
                        variant="outline"
                        className="text-xs lowercase">{getSubcategoryLabel(item.subcategory)}</Badge>
                  )}
                </div>
              </>
          )}

          {item.description && (
              <Text
                variant="body2"
                color="neutral"
                className={cn("line-clamp-2", variant === "featured" ? "mb-4" : "mb-3")}>
                {item.description}
              </Text>
          )}

          {variant === "featured" && (
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-4">
                {item.technique && <span>• {item.technique}</span>}
                {item.dimensions && <span>• {item.dimensions}</span>}
                {item.material && <span>• {item.material}</span>}
              </div>
          )}

          {variant === "grid" && (
              <Text
                variant="caption"
                color="neutral"
                className="mb-3">
                {[item.technique, item.dimensions, item.material].filter(Boolean).join(" • ")}
              </Text>
          )}

          <div className={cn("flex relative z-20", variant === "featured" && "gap-2")}>
            <div className={variant === "featured" ? "flex-1" : "w-full"}>
              {item.inStock !== false ? (
                <Button
                  asChild
                  className="w-full mt-4"
                  size="sm">
                  <Link href={detailUrl}>Zobrazit detail</Link>
                </Button>
              ) : (
                <Button
                  className="w-full mt-4"
                  size="sm"
                  disabled>Prodáno</Button>
              )}
            </div>
            {variant === "featured" && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="mt-4">
                <Link href="/contact">Kontakt</Link>
              </Button>
            )}
          </div>
        </CardContent>
        </Card>
      </div>
  )
}
