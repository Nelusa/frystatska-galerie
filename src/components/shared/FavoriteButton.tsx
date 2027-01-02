"use client"

import { useFavorites, type FavoriteProduct } from "@/lib/useFavorites"

import { HeartIcon } from "./HeartIcon"

interface FavoriteButtonProps {
  product: FavoriteProduct
  showText?: boolean
}

export function FavoriteButton({ product, showText = false }: FavoriteButtonProps) {
  const { toggleFavorite, isFavorite, isLoaded } = useFavorites()
  const favorite = isFavorite(product._id)
  const label = favorite ? "Odebrat z oblíbených" : "Přidat do oblíbených"

  return (
    <button
      type="button"
      className={showText ? "heart-text" : "heart"}
      onClick={() => toggleFavorite(product)}
      disabled={!isLoaded}
      aria-pressed={favorite}
      aria-label={`${label}: ${product.title}`}>
      <HeartIcon />
      {showText && (favorite ? "V oblíbených" : "Do oblíbených")}
    </button>
  )
}
