"use client"

import { useState } from "react"

import Link from "next/link"

import { ContactActions } from "@/components/shared"
import { matchFavorites } from "@/lib/favoritesStorage"
import type { Piece } from "@/lib/pieces"
import { useFavorites, type FavoriteProduct } from "@/lib/useFavorites"

import { PieceGrid } from "./PieceGrid"

interface FavoritesListProps {
  /** What the gallery offers now. The browser keeps a copy from the day a piece was saved. */
  pieces: Piece[]
}

export function FavoritesList({ pieces }: FavoritesListProps) {
  const { favorites, addToFavorites, removeFromFavorites, clearFavorites, isLoaded } = useFavorites()
  const [cleared, setCleared] = useState<FavoriteProduct[]>([])
  const { current, missing } = matchFavorites(favorites, pieces)
  const isEmpty = favorites.length === 0

  const clearAll = () => {
    setCleared(favorites)
    clearFavorites()
  }
  const undoClear = () => {
    cleared.forEach(addToFavorites)
    setCleared([])
  }

  return (
    <div className="wrap page min-h-[60vh]">
      <div className="page-head">
        <h1 className="h1">Oblíbené</h1>
        <p
          className="lead"
          aria-busy={!isLoaded}>
          {!isLoaded ? "Načítám…" : isEmpty
            ? "Zatím tu nic není. U každého obrazu i keramiky je srdíčko, ťukněte na něj a najdete je tady."
            : "Co se vám líbí, zůstává uložené jen v tomhle prohlížeči."}
        </p>
        <div role="status">
          {cleared.length > 0 && isEmpty && (
            <p className="actions pt-5">
              <span>Oblíbené jsou vymazané.</span>
              <button
                type="button"
                autoFocus
                className="link"
                onClick={undoClear}>Vrátit zpět</button>
            </p>
          )}
        </div>
        {isLoaded && (
          <div className="actions pt-4">
            {isEmpty ? <>
              <Link
                className="button"
                href="/artworks">Prohlédnout obrazy</Link>
              <Link
                className="link"
                href="/ceramics">Keramika</Link>
            </> : <button
              type="button"
              className="link"
              onClick={clearAll}>Vymazat všechno</button>}
          </div>
        )}
      </div>

      {current.length > 0 && <>
        <h2 className="sr-only">Uložená díla</h2>
        <PieceGrid pieces={current} />
        <section className="list-end">
          <h2 className="h3">Chcete je vidět naživo?</h2>
          <ContactActions />
        </section>
      </>}

      {missing.length > 0 && (
        <section
          aria-labelledby="missing-title"
          className="pt-16">
          <h2
            id="missing-title"
            className="h3 pb-4">Tohle už v nabídce není</h2>
          <ul className="specs">
            {missing.map(product => (
              <li
                key={product._id}
                className="flex items-center justify-between gap-4 border-t border-[#d9c6b1] py-1">
                <span>{[product.title, product.artist].filter(Boolean).join(", ")}</span>
                <button
                  type="button"
                  className="link"
                  aria-label={`Odebrat z oblíbených: ${product.title}`}
                  onClick={() => removeFromFavorites(product._id)}>Odebrat</button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
