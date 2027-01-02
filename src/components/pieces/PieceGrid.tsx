import type { CSSProperties } from "react"

import Image from "next/image"
import Link from "next/link"

import { FavoriteButton } from "@/components/shared"
import type { Piece } from "@/lib/pieces"

import { HungPicture } from "./HungPicture"
import { PieceLabel } from "./PieceLabel"
import { SwingArea } from "./SwingArea"

const Label = ({ piece }: { piece: Piece }) => (
  <div className="cell-label">
    <Link href={piece.href}><PieceLabel piece={piece} /></Link>
    <FavoriteButton product={piece.saved} />
  </div>
)

/** Pictures hang, everything else stands on a shelf. */
export function PieceGrid({ pieces }: { pieces: Piece[] }) {
  const paintings = pieces.filter(({ isPainting }) => isPainting)
  const others = pieces.filter(({ isPainting }) => !isPainting)
  // The largest picture fills its place and the rest keeps the proportions to it.
  const scale = {
    "--widest": Math.max(60, ...paintings.map(({ hung }) => hung.w)),
    "--tallest": Math.max(...paintings.map(({ hung }) => hung.h)),
  } as CSSProperties

  return (
    <>
      {paintings.length > 0 && (
        <SwingArea>
          <ul
            className="wall-grid"
            style={scale}>
            {paintings.map((piece, index) => (
              <li key={piece.id}>
                <div className="wall-cell">
                  <div className="wall-slot"><HungPicture
                    piece={piece}
                    priority={index < 2}
                    sizes="(max-width: 899px) 50vw, 340px" /></div>
                  <Label piece={piece} />
                </div>
              </li>
            ))}
          </ul>
        </SwingArea>
      )}
      {others.length > 0 && (
        <ul className={paintings.length > 0 ? "shelf-grid mt-16" : "shelf-grid"}>
          {others.map((piece, index) => (
            <li key={piece.id}>
              <span className="shelf-photo">
                {piece.photo ? <Image
                  src={piece.photo}
                  alt=""
                  width={350}
                  height={350}
                  priority={paintings.length === 0 && index < 3}
                  sizes="(max-width: 599px) 33vw, 230px" /> : <span className="hung-empty">{piece.title}</span>}
              </span>
              <span className="shelf-line" />
              <Label piece={piece} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
